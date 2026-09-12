import { prisma } from "./db";
import type { CartItemInput } from "./validation";
import type { OptionGroupType } from "@/types";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  RICALCOLO DEI PREZZI LATO SERVER
 *
 *  ⚠️  SICUREZZA: il browser invia SOLO identificativi e quantità.
 *  Nessun prezzo che arriva dal client viene mai usato. Ogni importo
 *  viene riletto dal database e ricalcolato qui. Se qualcuno modifica
 *  i dati con gli strumenti per sviluppatori, l'ordine viene comunque
 *  salvato con i prezzi corretti.
 *
 *  Qui vengono verificate anche tutte le regole del prodotto:
 *  disponibilità, quantità minima e massima, gruppi obbligatori,
 *  numero minimo e massimo di scelte per gruppo.
 * ═══════════════════════════════════════════════════════════════════
 */

export type PricedOption = {
  optionId: string;
  name: string;
  type: OptionGroupType;
  groupName: string;
  /** Prezzo in centesimi per singolo pezzo */
  price: number;
  sortOrder: number;
};

export type PricedItem = {
  productId: string;
  productName: string;
  categoryName: string;
  quantity: number;
  basePrice: number;
  unitPrice: number;
  lineTotal: number;
  notes: string;
  options: PricedOption[];
};

export type PricingSuccess = {
  ok: true;
  items: PricedItem[];
  subtotal: number;
  serviceFee: number;
  total: number;
};

export type PricingFailure = { ok: false; errors: string[] };

export type PricingResult = PricingSuccess | PricingFailure;

export async function priceOrderItems(
  restaurantId: string,
  items: CartItemInput[],
  options: { serviceFee: number; minimumOrder: number },
): Promise<PricingResult> {
  const errors: string[] = [];

  if (items.length === 0) {
    return { ok: false, errors: ["Il carrello è vuoto."] };
  }

  // Una sola query per tutti i prodotti del carrello.
  const productIds = [...new Set(items.map((i) => i.productId))];
  const products = await prisma.product.findMany({
    where: { id: { in: productIds }, restaurantId },
    include: {
      category: true,
      optionGroups: {
        orderBy: { sortOrder: "asc" },
        include: { options: { orderBy: { sortOrder: "asc" } } },
      },
    },
  });

  const productsById = new Map(products.map((p) => [p.id, p]));
  const pricedItems: PricedItem[] = [];

  for (const item of items) {
    const product = productsById.get(item.productId);

    if (!product) {
      errors.push("Uno dei prodotti nel carrello non esiste più.");
      continue;
    }
    if (!product.available) {
      errors.push(`"${product.name}" non è più disponibile.`);
      continue;
    }
    if (item.quantity < product.minQuantity) {
      errors.push(
        `Per "${product.name}" la quantità minima è ${product.minQuantity}.`,
      );
      continue;
    }
    if (product.maxQuantity > 0 && item.quantity > product.maxQuantity) {
      errors.push(
        `Per "${product.name}" la quantità massima è ${product.maxQuantity}.`,
      );
      continue;
    }

    // Indicizza tutte le opzioni valide di questo prodotto.
    const optionIndex = new Map<
      string,
      { option: (typeof product.optionGroups)[number]["options"][number]; group: (typeof product.optionGroups)[number] }
    >();
    for (const group of product.optionGroups) {
      for (const option of group.options) {
        optionIndex.set(option.id, { option, group });
      }
    }

    const selectedIds = [...new Set(item.optionIds)];
    const chosen: PricedOption[] = [];
    const countPerGroup = new Map<string, number>();
    let itemHasError = false;

    for (const optionId of selectedIds) {
      const found = optionIndex.get(optionId);
      if (!found) {
        errors.push(
          `Una delle opzioni scelte per "${product.name}" non è più valida.`,
        );
        itemHasError = true;
        break;
      }
      if (!found.option.available) {
        errors.push(
          `L'opzione "${found.option.name}" di "${product.name}" non è più disponibile.`,
        );
        itemHasError = true;
        break;
      }

      countPerGroup.set(
        found.group.id,
        (countPerGroup.get(found.group.id) ?? 0) + 1,
      );

      chosen.push({
        optionId: found.option.id,
        name: found.option.name,
        type: found.group.type as OptionGroupType,
        groupName: found.group.name,
        price: found.option.priceDelta,
        sortOrder: found.group.sortOrder * 1000 + found.option.sortOrder,
      });
    }

    if (itemHasError) continue;

    // Regole di ogni gruppo di opzioni.
    for (const group of product.optionGroups) {
      const count = countPerGroup.get(group.id) ?? 0;
      const isVariant = group.type === "VARIANT";
      const minRequired = isVariant
        ? 1
        : group.required
          ? Math.max(1, group.minSelect)
          : group.minSelect;
      const maxAllowed = isVariant ? 1 : group.maxSelect;

      if (count < minRequired) {
        errors.push(
          minRequired === 1
            ? `Per "${product.name}" devi scegliere: ${group.name}.`
            : `Per "${product.name}" devi selezionare almeno ${minRequired} opzioni in "${group.name}".`,
        );
        itemHasError = true;
      }
      if (maxAllowed > 0 && count > maxAllowed) {
        errors.push(
          `Per "${product.name}" puoi selezionare al massimo ${maxAllowed} opzioni in "${group.name}".`,
        );
        itemHasError = true;
      }
    }

    if (itemHasError) continue;

    chosen.sort((a, b) => a.sortOrder - b.sortOrder);

    const optionsTotal = chosen.reduce((sum, o) => sum + o.price, 0);
    const unitPrice = product.basePrice + optionsTotal;

    pricedItems.push({
      productId: product.id,
      productName: product.name,
      categoryName: product.category.name,
      quantity: item.quantity,
      basePrice: product.basePrice,
      unitPrice,
      lineTotal: unitPrice * item.quantity,
      notes: item.notes.trim(),
      options: chosen,
    });
  }

  if (errors.length > 0) {
    return { ok: false, errors: [...new Set(errors)] };
  }

  const subtotal = pricedItems.reduce((sum, i) => sum + i.lineTotal, 0);

  if (options.minimumOrder > 0 && subtotal < options.minimumOrder) {
    const missing = ((options.minimumOrder - subtotal) / 100)
      .toFixed(2)
      .replace(".", ",");
    return {
      ok: false,
      errors: [
        `L'ordine minimo è di ${(options.minimumOrder / 100)
          .toFixed(2)
          .replace(".", ",")} €. Ti mancano ancora ${missing} €.`,
      ],
    };
  }

  const serviceFee = options.serviceFee;

  return {
    ok: true,
    items: pricedItems,
    subtotal,
    serviceFee,
    total: subtotal + serviceFee,
  };
}
