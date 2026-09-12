import { prisma } from "./db";
import { getZonedNow } from "./datetime";
import { generatePickupDays, isSlotSelectable, slotKey } from "./pickup-slots";
import { priceOrderItems } from "./pricing";
import { getClosureMap, paymentMethodLabel, toRestaurantView } from "./restaurant";
import type { CreateOrderInput } from "./validation";
import type { OptionGroupType, OrderStatus, OrderView } from "@/types";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  SERVIZIO ORDINI
 *  Tutta la logica di creazione e aggiornamento degli ordini vive qui,
 *  così le rotte API restano sottili e la stessa logica è riutilizzabile
 *  (per esempio da un futuro ordine inserito a mano dall'admin).
 * ═══════════════════════════════════════════════════════════════════
 */

/** Fuso orario del ristorante. Nella BETA è uno solo per tutta l'app. */
export const RESTAURANT_TIMEZONE =
  process.env.RESTAURANT_TIMEZONE || "Europe/Rome";

// Stati ed etichette vivono in src/lib/order-status.ts perché servono
// anche ai componenti che girano nel browser (questo file usa Prisma).
export { ORDER_STATUSES, ORDER_STATUS_LABELS } from "./order-status";

export type CreateOrderResult =
  | { ok: true; order: OrderView }
  | { ok: false; errors: string[] };

/**
 * Conta gli ordini già presenti per ogni orario di ritiro.
 * Serve ad applicare il limite "massimo N ordini per orario".
 */
export async function getBookedCounts(
  restaurantId: string,
  fromDate: string,
): Promise<Record<string, number>> {
  const orders = await prisma.order.findMany({
    where: {
      restaurantId,
      pickupDate: { gte: fromDate },
      status: { not: "ANNULLATO" },
    },
    select: { pickupDate: true, pickupTime: true },
  });

  const counts: Record<string, number> = {};
  for (const o of orders) {
    const key = slotKey(o.pickupDate, o.pickupTime);
    counts[key] = (counts[key] ?? 0) + 1;
  }
  return counts;
}

/** Giorni e orari di ritiro attualmente prenotabili. */
export async function getAvailablePickupDays(restaurantId: string) {
  const record = await prisma.restaurant.findUnique({
    where: { id: restaurantId },
    include: { openingHours: true },
  });
  if (!record) return [];

  const now = getZonedNow(RESTAURANT_TIMEZONE);
  const [closures, bookedCounts] = await Promise.all([
    getClosureMap(restaurantId),
    getBookedCounts(restaurantId, now.date),
  ]);

  return generatePickupDays({
    now,
    openingHours: record.openingHours
      .filter((h) => !h.isClosed)
      .map((h) => ({
        weekday: h.weekday,
        opensAt: h.opensAt,
        closesAt: h.closesAt,
        label: h.label,
      })),
    closures,
    rules: {
      slotIntervalMinutes: record.slotIntervalMinutes,
      preparationTimeMinutes: record.preparationTimeMinutes,
      maxOrdersPerSlot: record.maxOrdersPerSlot,
      maxDaysAhead: record.maxDaysAhead,
    },
    bookedCounts,
  });
}

/**
 * Crea un ordine applicando TUTTE le validazioni lato server:
 * prezzi ricalcolati, opzioni obbligatorie, orario realmente libero.
 */
export async function createOrder(
  restaurantSlug: string,
  input: CreateOrderInput,
  userId?: string,
): Promise<CreateOrderResult> {
  const record = await prisma.restaurant.findUnique({
    where: { slug: restaurantSlug },
    include: { openingHours: true, closures: true },
  });

  if (!record || !record.active) {
    return { ok: false, errors: ["Ristorante non disponibile."] };
  }

  const restaurant = toRestaurantView(record);

  // 1. Metodo di pagamento consentito
  const method = restaurant.paymentMethods.find(
    (m) => m.id === input.paymentMethod && m.enabled,
  );
  if (!method) {
    return {
      ok: false,
      errors: ["Il metodo di pagamento selezionato non è disponibile."],
    };
  }

  // 2. Prezzi e regole dei prodotti (mai fidarsi del browser)
  const pricing = await priceOrderItems(record.id, input.items, {
    serviceFee: record.serviceFee,
    minimumOrder: record.minimumOrder,
  });
  if (!pricing.ok) {
    return { ok: false, errors: pricing.errors };
  }

  // 3. Orario di ritiro realmente disponibile in questo momento
  const days = await getAvailablePickupDays(record.id);
  const slotCheck = isSlotSelectable(days, input.pickupDate, input.pickupTime);
  if (!slotCheck.ok) {
    return { ok: false, errors: [slotCheck.error] };
  }

  // 4. Salvataggio
  const created = await prisma.$transaction(async (tx) => {
    // Numero ordine leggibile e progressivo (#1042, #1043, ...)
    const bumped = await tx.restaurant.update({
      where: { id: record.id },
      data: { lastOrderNumber: { increment: 1 } },
      select: { lastOrderNumber: true },
    });

    const phone = input.customer.phone.trim();
    // Un record per ordine: i dati restano la fotografia del checkout.
    const customer = await tx.customer.create({
      data: {
        firstName: input.customer.firstName.trim(),
        lastName: input.customer.lastName.trim(),
        phone,
        email: input.customer.email.trim(),
        userId,
      },
    });

    return tx.order.create({
      data: {
        orderNumber: bumped.lastOrderNumber,
        restaurantId: record.id,
        customerId: customer.id,
        status: "NUOVO",
        pickupDate: input.pickupDate,
        pickupTime: input.pickupTime,
        subtotal: pricing.subtotal,
        serviceFee: pricing.serviceFee,
        total: pricing.total,
        paymentMethod: method.id,
        paymentStatus: method.id === "PICKUP" ? "DA_PAGARE" : "DA_PAGARE",
        notes: input.notes.trim(),
        items: {
          create: pricing.items.map((item, index) => ({
            productId: item.productId,
            productName: item.productName,
            categoryName: item.categoryName,
            quantity: item.quantity,
            basePrice: item.basePrice,
            unitPrice: item.unitPrice,
            lineTotal: item.lineTotal,
            notes: item.notes,
            sortOrder: index,
            options: {
              create: item.options.map((option, optionIndex) => ({
                name: option.name,
                type: option.type,
                groupName: option.groupName,
                price: option.price,
                sortOrder: optionIndex,
              })),
            },
          })),
        },
      },
      include: ORDER_INCLUDE,
    });
  });

  return {
    ok: true,
    order: toOrderView(created, restaurant.paymentMethods),
  };
}

export const ORDER_INCLUDE = {
  customer: true,
  items: {
    orderBy: { sortOrder: "asc" },
    include: { options: { orderBy: { sortOrder: "asc" } } },
  },
} as const;

type OrderRecord = Awaited<
  ReturnType<typeof prisma.order.findFirstOrThrow<{ include: typeof ORDER_INCLUDE }>>
>;

/** Trasforma il record del database nella vista usata dall'interfaccia. */
export function toOrderView(
  order: OrderRecord,
  paymentMethods: { id: string; label: string }[],
): OrderView {
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    status: order.status as OrderStatus,
    pickupDate: order.pickupDate,
    pickupTime: order.pickupTime,
    subtotal: order.subtotal,
    serviceFee: order.serviceFee,
    total: order.total,
    paymentMethod: order.paymentMethod,
    paymentMethodLabel: paymentMethodLabel(paymentMethods, order.paymentMethod),
    notes: order.notes,
    createdAt: order.createdAt.toISOString(),
    printedAt: order.printedAt ? order.printedAt.toISOString() : null,
    customer: {
      firstName: order.customer.firstName,
      lastName: order.customer.lastName,
      phone: order.customer.phone,
      email: order.customer.email,
    },
    items: order.items.map((item) => ({
      id: item.id,
      productName: item.productName,
      categoryName: item.categoryName,
      quantity: item.quantity,
      basePrice: item.basePrice,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
      notes: item.notes,
      options: item.options.map((option) => ({
        id: option.id,
        name: option.name,
        type: option.type as OptionGroupType,
        groupName: option.groupName,
        price: option.price,
      })),
    })),
  };
}

/** Ordine cercato per numero leggibile (usato nella pagina di conferma). */
export async function getOrderByNumber(
  restaurantId: string,
  orderNumber: number,
  paymentMethods: { id: string; label: string }[],
): Promise<OrderView | null> {
  const order = await prisma.order.findFirst({
    where: { restaurantId, orderNumber },
    include: ORDER_INCLUDE,
  });
  return order ? toOrderView(order, paymentMethods) : null;
}

export async function getOrderById(
  restaurantId: string,
  id: string,
  paymentMethods: { id: string; label: string }[],
): Promise<OrderView | null> {
  const order = await prisma.order.findFirst({
    where: { restaurantId, id },
    include: ORDER_INCLUDE,
  });
  return order ? toOrderView(order, paymentMethods) : null;
}

/** Elenco ordini per l'area ristorante. */
export async function listOrders(
  restaurantId: string,
  filters: { status?: OrderStatus | "ATTIVI"; date?: string } = {},
  paymentMethods: { id: string; label: string }[] = [],
): Promise<OrderView[]> {
  const where: Record<string, unknown> = { restaurantId };

  if (filters.status === "ATTIVI") {
    where.status = { in: ["NUOVO", "IN_PREPARAZIONE", "PRONTO"] };
  } else if (filters.status) {
    where.status = filters.status;
  }
  if (filters.date) where.pickupDate = filters.date;

  const orders = await prisma.order.findMany({
    where,
    orderBy: [{ pickupDate: "asc" }, { pickupTime: "asc" }, { orderNumber: "asc" }],
    include: ORDER_INCLUDE,
    take: 200,
  });

  return orders.map((o) => toOrderView(o, paymentMethods));
}

export async function updateOrderStatus(
  restaurantId: string,
  orderId: string,
  status: OrderStatus,
) {
  const existing = await prisma.order.findFirst({
    where: { id: orderId, restaurantId },
    select: { id: true },
  });
  if (!existing) return null;

  return prisma.order.update({ where: { id: orderId }, data: { status } });
}

/** Registra che la comanda è stata stampata (utile per non ristampare). */
export async function markOrderPrinted(restaurantId: string, orderId: string) {
  const existing = await prisma.order.findFirst({
    where: { id: orderId, restaurantId },
    select: { id: true },
  });
  if (!existing) return null;

  return prisma.order.update({
    where: { id: orderId },
    data: { printedAt: new Date() },
  });
}
