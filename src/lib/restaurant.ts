import { prisma } from "./db";
import { parseJson } from "./json-fields";
import type {
  CustomerMessages,
  MenuCategory,
  MenuProduct,
  OptionGroupType,
  PaymentMethod,
  RestaurantView,
} from "@/types";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  ACCESSO AI DATI DEL RISTORANTE  (punto unico di ingresso)
 *
 *  MULTI-RISTORANTE
 *  Tutto il codice dell'applicazione passa da qui e lavora sempre con
 *  un `restaurantId`. Oggi la BETA serve un solo ristorante, definito
 *  da NEXT_PUBLIC_RESTAURANT_SLUG. Per diventare multi-tenant basterà
 *  ricavare lo slug dal sottodominio o dal percorso e passarlo a queste
 *  stesse funzioni: nessuna query è legata a un ristorante specifico.
 * ═══════════════════════════════════════════════════════════════════
 */

/** Slug del ristorante servito da questa installazione. */
export const DEFAULT_RESTAURANT_SLUG =
  process.env.NEXT_PUBLIC_RESTAURANT_SLUG || "casa-napoli";

const DEFAULT_MESSAGES: CustomerMessages = {
  heroTitle: "Ordina online e ritira quando vuoi",
  heroSubtitle: "Scegli i tuoi piatti e indica l'orario di ritiro.",
  heroCta: "Ordina da asporto",
  noticeBanner: "",
  orderConfirmed: "Il tuo ordine sarà pronto per le {ora}.",
  noSlotsAvailable: "Al momento non ci sono orari disponibili.",
  checkoutNote: "",
};

/** Record Prisma del ristorante con orari e chiusure. */
export async function getRestaurantRecord(
  slug: string = DEFAULT_RESTAURANT_SLUG,
) {
  return prisma.restaurant.findUnique({
    where: { slug },
    include: {
      openingHours: { orderBy: [{ weekday: "asc" }, { opensAt: "asc" }] },
      closures: true,
    },
  });
}

type RestaurantRecord = NonNullable<
  Awaited<ReturnType<typeof getRestaurantRecord>>
>;

/** Trasforma il record del database nella vista pubblica del ristorante. */
export function toRestaurantView(record: RestaurantRecord): RestaurantView {
  return {
    id: record.id,
    slug: record.slug,
    name: record.name,
    description: record.description,
    logoUrl: record.logoUrl,
    logoEmoji: record.logoEmoji,
    phone: record.phone,
    email: record.email,
    address: record.address,
    city: record.city,
    zipCode: record.zipCode,
    vatNumber: record.vatNumber,
    primaryColor: record.primaryColor,
    secondaryColor: record.secondaryColor,
    currency: record.currency,
    minimumOrder: record.minimumOrder,
    serviceFee: record.serviceFee,
    serviceFeeLabel: record.serviceFeeLabel,
    pickupEnabled: record.pickupEnabled,
    deliveryEnabled: record.deliveryEnabled,
    paymentMethods: parseJson<PaymentMethod[]>(record.paymentMethodsJson, []),
    messages: {
      ...DEFAULT_MESSAGES,
      ...parseJson<Partial<CustomerMessages>>(record.messagesJson, {}),
    },
    socialLinks: parseJson<Record<string, string>>(record.socialLinksJson, {}),
    slotIntervalMinutes: record.slotIntervalMinutes,
    preparationTimeMinutes: record.preparationTimeMinutes,
    maxOrdersPerSlot: record.maxOrdersPerSlot,
    maxDaysAhead: record.maxDaysAhead,
    openingHours: record.openingHours.map((h) => ({
      weekday: h.weekday,
      opensAt: h.opensAt,
      closesAt: h.closesAt,
      label: h.label,
      isClosed: h.isClosed,
    })),
  };
}

/** Vista pubblica del ristorante, oppure null se non esiste. */
export async function getRestaurant(
  slug: string = DEFAULT_RESTAURANT_SLUG,
): Promise<RestaurantView | null> {
  const record = await getRestaurantRecord(slug);
  return record ? toRestaurantView(record) : null;
}

/** Chiusure straordinarie indicizzate per data: { "2026-12-25": "Natale" }. */
export async function getClosureMap(
  restaurantId: string,
): Promise<Record<string, string>> {
  const closures = await prisma.closure.findMany({ where: { restaurantId } });
  return Object.fromEntries(closures.map((c) => [c.date, c.reason]));
}

/**
 * Menu completo del ristorante.
 * @param onlyAvailable true per il sito cliente (nasconde categorie e
 *                      prodotti disattivati), false per l'area admin.
 */
export async function getMenu(
  restaurantId: string,
  onlyAvailable = true,
): Promise<MenuCategory[]> {
  const categories = await prisma.category.findMany({
    where: {
      restaurantId,
      ...(onlyAvailable ? { active: true } : {}),
    },
    orderBy: { sortOrder: "asc" },
    include: {
      products: {
        where: onlyAvailable ? { available: true } : {},
        orderBy: { sortOrder: "asc" },
        include: {
          optionGroups: {
            orderBy: { sortOrder: "asc" },
            include: {
              options: {
                where: onlyAvailable ? { available: true } : {},
                orderBy: { sortOrder: "asc" },
              },
            },
          },
        },
      },
    },
  });

  return categories.map((category) => ({
    id: category.id,
    name: category.name,
    slug: category.slug,
    description: category.description,
    emoji: category.emoji,
    active: category.active,
    products: category.products.map(
      (product): MenuProduct => ({
        id: product.id,
        name: product.name,
        slug: product.slug,
        description: product.description,
        basePrice: product.basePrice,
        imageUrl: product.imageUrl,
        badge: product.badge,
        allergens: product.allergens,
        available: product.available,
        minQuantity: product.minQuantity,
        maxQuantity: product.maxQuantity,
        categoryId: category.id,
        categoryName: category.name,
        optionGroups: product.optionGroups.map((group) => ({
          id: group.id,
          name: group.name,
          helpText: group.helpText,
          type: group.type as OptionGroupType,
          required: group.required,
          minSelect: group.minSelect,
          maxSelect: group.maxSelect,
          options: group.options.map((option) => ({
            id: option.id,
            name: option.name,
            priceDelta: option.priceDelta,
            available: option.available,
            isDefault: option.isDefault,
          })),
        })),
      }),
    ),
  }));
}

/** Etichetta leggibile di un metodo di pagamento salvato nell'ordine. */
export function paymentMethodLabel(
  methods: Pick<PaymentMethod, "id" | "label">[],
  id: string,
): string {
  return methods.find((m) => m.id === id)?.label ?? "Al ritiro";
}
