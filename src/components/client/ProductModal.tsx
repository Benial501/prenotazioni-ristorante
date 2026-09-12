"use client";

import Image from "next/image";
import { useEffect, useMemo, useState } from "react";
import { Modal } from "@/components/ui/Modal";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { OptionGroup } from "./OptionGroup";
import { formatPrice } from "@/lib/money";
import type { CartLine, MenuOptionGroup, MenuProduct } from "@/types";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  PERSONALIZZAZIONE DEL PRODOTTO
 *
 *  È il cuore dell'esperienza d'ordine: variante, ingredienti da
 *  togliere, extra, note per la cucina e quantità.
 *
 *  Il componente è completamente generico: legge i gruppi di opzioni
 *  del prodotto e costruisce l'interfaccia di conseguenza. Un prodotto
 *  senza opzioni mostra solo quantità e note; un prodotto con cinque
 *  gruppi li mostra tutti, senza modifiche al codice.
 * ═══════════════════════════════════════════════════════════════════
 */

type Props = {
  product: MenuProduct | null;
  currency: string;
  open: boolean;
  onClose: () => void;
  onConfirm: (line: Omit<CartLine, "lineId">) => void;
  /** Valorizzato quando si sta modificando una riga già nel carrello */
  editing?: { quantity: number; optionIds: string[]; notes: string } | null;
};

/** Opzioni preselezionate all'apertura (le "isDefault", o la prima variante). */
function initialSelection(groups: MenuOptionGroup[]): string[] {
  const selected: string[] = [];
  for (const group of groups) {
    const defaults = group.options.filter((o) => o.isDefault);
    if (defaults.length > 0) {
      const limit = group.type === "VARIANT" || group.maxSelect === 1 ? 1 : defaults.length;
      selected.push(...defaults.slice(0, limit).map((o) => o.id));
    } else if (group.type === "VARIANT" && group.options.length > 0) {
      // Una variante obbligatoria parte sempre con la prima opzione scelta.
      selected.push(group.options[0].id);
    }
  }
  return selected;
}

export function ProductModal({
  product,
  currency,
  open,
  onClose,
  onConfirm,
  editing = null,
}: Props) {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [quantity, setQuantity] = useState(1);
  const [notes, setNotes] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  // Ogni volta che si apre un prodotto diverso, si riparte da zero
  // (oppure dai valori della riga che si sta modificando).
  useEffect(() => {
    if (!product || !open) return;
    setSelectedIds(editing ? editing.optionIds : initialSelection(product.optionGroups));
    setQuantity(editing ? editing.quantity : Math.max(1, product.minQuantity));
    setNotes(editing ? editing.notes : "");
    setErrors({});
  }, [product, open, editing]);

  const toggleOption = (group: MenuOptionGroup, optionId: string) => {
    const singleChoice = group.type === "VARIANT" || group.maxSelect === 1;
    const groupOptionIds = group.options.map((o) => o.id);

    setSelectedIds((current) => {
      if (singleChoice) {
        // Sostituisce la scelta precedente all'interno dello stesso gruppo
        return [...current.filter((id) => !groupOptionIds.includes(id)), optionId];
      }
      return current.includes(optionId)
        ? current.filter((id) => id !== optionId)
        : [...current, optionId];
    });

    setErrors((current) => {
      if (!current[group.id]) return current;
      const next = { ...current };
      delete next[group.id];
      return next;
    });
  };

  const selectedOptions = useMemo(() => {
    if (!product) return [];
    return product.optionGroups.flatMap((group) =>
      group.options
        .filter((option) => selectedIds.includes(option.id))
        .map((option) => ({
          id: option.id,
          name: option.name,
          type: group.type,
          groupName: group.name,
          price: option.priceDelta,
        })),
    );
  }, [product, selectedIds]);

  const unitPrice = useMemo(() => {
    if (!product) return 0;
    return (
      product.basePrice + selectedOptions.reduce((sum, o) => sum + o.price, 0)
    );
  }, [product, selectedOptions]);

  if (!product) return null;

  /** Applica le stesse regole che il server verificherà di nuovo. */
  const validate = (): boolean => {
    const found: Record<string, string> = {};
    for (const group of product.optionGroups) {
      const count = selectedIds.filter((id) =>
        group.options.some((o) => o.id === id),
      ).length;

      const isVariant = group.type === "VARIANT";
      const min = isVariant ? 1 : group.required ? Math.max(1, group.minSelect) : group.minSelect;
      const max = isVariant ? 1 : group.maxSelect;

      if (count < min) {
        found[group.id] =
          min === 1
            ? `Scegli un'opzione in "${group.name}".`
            : `Seleziona almeno ${min} opzioni.`;
      } else if (max > 0 && count > max) {
        found[group.id] = `Puoi selezionare al massimo ${max} opzioni.`;
      }
    }
    setErrors(found);
    return Object.keys(found).length === 0;
  };

  const handleConfirm = () => {
    if (!validate()) {
      // Porta l'utente sul primo gruppo con errore
      const firstError = document.querySelector<HTMLElement>('[role="alert"]');
      firstError?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    onConfirm({
      productId: product.id,
      productName: product.name,
      categoryName: product.categoryName,
      imageUrl: product.imageUrl,
      basePrice: product.basePrice,
      quantity,
      notes: notes.trim(),
      options: selectedOptions,
      unitPrice,
      minQuantity: product.minQuantity,
      maxQuantity: product.maxQuantity,
    });
    onClose();
  };

  const total = unitPrice * quantity;

  return (
    <Modal
      open={open}
      onClose={onClose}
      ariaLabel={`Personalizza ${product.name}`}
      footer={
        <Button size="lg" fullWidth onClick={handleConfirm}>
          <span>{editing ? "Salva modifiche" : "Aggiungi al carrello"}</span>
          <span aria-hidden="true">·</span>
          <span className="tabular-nums">{formatPrice(total, currency)}</span>
        </Button>
      }
    >
      {/* Immagine e intestazione */}
      <div className="relative">
        <div className="relative h-44 w-full bg-canvas-deep sm:h-52">
          {product.imageUrl && (
            <Image
              src={product.imageUrl}
              alt=""
              fill
              sizes="(max-width: 640px) 100vw, 512px"
              className="object-cover"
              priority
            />
          )}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Chiudi"
          className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-surface/95 text-xl font-medium shadow-sm transition-colors hover:bg-surface"
        >
          ×
        </button>
      </div>

      <div className="px-4 pb-5 pt-4 sm:px-6">
        <h2 className="font-display text-2xl">{product.name}</h2>
        {product.description && (
          <p className="mt-1.5 leading-relaxed text-muted">{product.description}</p>
        )}
        <p className="mt-3 text-lg font-semibold tabular-nums">
          {formatPrice(product.basePrice, currency)}
        </p>
        {product.allergens && (
          <p className="mt-3 rounded-lg bg-canvas px-3 py-2 text-xs text-muted">
            <span className="font-semibold">Allergeni:</span> {product.allergens}
          </p>
        )}
      </div>

      {/* Gruppi di opzioni generati dai dati del prodotto */}
      {product.optionGroups.map((group) => (
        <OptionGroup
          key={group.id}
          group={group}
          selectedIds={selectedIds}
          onToggle={(optionId) => toggleOption(group, optionId)}
          currency={currency}
          error={errors[group.id]}
        />
      ))}

      {/* Note per la cucina */}
      <div className="border-t border-line px-4 py-5 sm:px-6">
        <label
          htmlFor="note-prodotto"
          className="font-display text-base font-semibold"
        >
          Note per la cucina
        </label>
        <p className="mb-2.5 mt-0.5 text-sm text-muted">
          Facoltativo — es. &laquo;ben cotta&raquo;, &laquo;tagliata a spicchi&raquo;
        </p>
        <textarea
          id="note-prodotto"
          value={notes}
          onChange={(e) => setNotes(e.target.value.slice(0, 300))}
          rows={2}
          placeholder="Scrivi qui una richiesta particolare"
          className="w-full resize-y rounded-xl border border-line bg-surface px-3.5 py-3 text-[16px] placeholder:text-faint focus:border-brand"
        />
      </div>

      {/* Quantità */}
      <div className="flex items-center justify-between border-t border-line px-4 py-5 sm:px-6">
        <span className="font-display text-base font-semibold">Quantità</span>
        <QuantityStepper
          value={quantity}
          onChange={setQuantity}
          min={Math.max(1, product.minQuantity)}
          max={product.maxQuantity || 99}
          label={`Quantità di ${product.name}`}
        />
      </div>
    </Modal>
  );
}
