import Link from "next/link";
import { requireAdminPageRestaurant } from "@/lib/admin-auth";
import { toRestaurantView } from "@/lib/restaurant";
import { listOrders, RESTAURANT_TIMEZONE, getAvailablePickupDays } from "@/lib/orders";
import { getZonedNow, WEEKDAY_NAMES } from "@/lib/datetime";
import { formatPrice } from "@/lib/money";
import { prisma } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * RIEPILOGO
 * La prima schermata che il ristoratore vede: cosa succede oggi.
 */
export default async function AdminDashboardPage() {
  const record = await requireAdminPageRestaurant();
  const restaurant = toRestaurantView(record);
  const now = getZonedNow(RESTAURANT_TIMEZONE);

  const [todayOrders, activeOrders, productCount, categoryCount, pickupDays] =
    await Promise.all([
      listOrders(record.id, { date: now.date }, restaurant.paymentMethods),
      listOrders(record.id, { status: "ATTIVI" }, restaurant.paymentMethods),
      prisma.product.count({ where: { restaurantId: record.id } }),
      prisma.category.count({ where: { restaurantId: record.id } }),
      getAvailablePickupDays(record.id),
    ]);

  const validToday = todayOrders.filter((o) => o.status !== "ANNULLATO");
  const revenueToday = validToday.reduce((sum, o) => sum + o.total, 0);
  const newOrders = activeOrders.filter((o) => o.status === "NUOVO");
  const today = pickupDays[0];

  const cards = [
    {
      label: "Ordini di oggi",
      value: String(validToday.length),
      hint: `${newOrders.length} da accettare`,
    },
    {
      label: "Incasso previsto oggi",
      value: formatPrice(revenueToday, restaurant.currency),
      hint: "Ordini non annullati",
    },
    {
      label: "Da gestire",
      value: String(activeOrders.length),
      hint: "Nuovi, in preparazione o pronti",
    },
    {
      label: "Menu",
      value: `${productCount} prodotti`,
      hint: `in ${categoryCount} categorie`,
    },
  ];

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <header className="mb-6">
        <h1 className="text-3xl">Buongiorno</h1>
        <p className="mt-1 text-muted">
          {WEEKDAY_NAMES[now.weekday]} — sono le {now.time}.{" "}
          {today?.closed
            ? "Oggi il ristorante è chiuso."
            : today?.hasAvailability
              ? "Il ritiro online è aperto."
              : "Non ci sono più orari di ritiro disponibili per oggi."}
        </p>
      </header>

      {/* Numeri principali */}
      <div data-guide="riepilogo" className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-line bg-surface p-5"
          >
            <p className="text-sm font-medium text-muted">{card.label}</p>
            <p className="mt-1.5 font-display text-3xl font-semibold">
              {card.value}
            </p>
            <p className="mt-0.5 text-xs text-faint">{card.hint}</p>
          </div>
        ))}
      </div>

      {/* Ordini in arrivo */}
      <section className="mt-8">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="text-2xl">Prossimi ritiri</h2>
          <Link
            href="/admin/ordini"
            className="font-semibold text-brand hover:underline"
          >
            Vedi tutti gli ordini →
          </Link>
        </div>

        {activeOrders.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-line bg-surface p-10 text-center">
            <p className="text-lg font-medium">Nessun ordine in attesa</p>
            <p className="mt-1 text-muted">
              Quando arriva un ordine lo trovi qui e nella sezione Ordini.
            </p>
          </div>
        ) : (
          <ul className="divide-y divide-[var(--color-line)] overflow-hidden rounded-2xl border border-line bg-surface">
            {activeOrders.slice(0, 6).map((order) => (
              <li key={order.id}>
                <Link
                  href="/admin/ordini"
                  className="flex items-center gap-4 px-5 py-4 transition-colors hover:bg-canvas"
                >
                  <span className="font-display text-2xl font-semibold tabular-nums text-brand">
                    {order.pickupTime}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold">
                      #{order.orderNumber} · {order.customer.firstName}{" "}
                      {order.customer.lastName}
                    </span>
                    <span className="block truncate text-sm text-muted">
                      {order.items
                        .map((i) => `${i.quantity}× ${i.productName}`)
                        .join(", ")}
                    </span>
                  </span>
                  <span className="shrink-0 font-semibold tabular-nums">
                    {formatPrice(order.total, restaurant.currency)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Scorciatoie */}
      <section className="mt-8">
        <h2 className="mb-3 text-2xl">Cosa vuoi fare?</h2>
        <div data-guide="scorciatoie" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {[
            {
              href: "/admin/menu",
              title: "Modificare il menu",
              text: "Aggiungi piatti, cambia prezzi, metti in pausa un prodotto finito.",
            },
            {
              href: "/admin/orari",
              title: "Cambiare gli orari",
              text: "Giorni di apertura, fasce orarie e orari di ritiro disponibili.",
            },
            {
              href: "/admin/impostazioni",
              title: "Dati del ristorante",
              text: "Nome, contatti, colori, ordine minimo e messaggi ai clienti.",
            },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="rounded-2xl border border-line bg-surface p-5 transition-shadow hover:shadow-[var(--shadow-soft)]"
            >
              <p className="font-display text-lg font-semibold">{item.title}</p>
              <p className="mt-1 text-sm text-muted">{item.text}</p>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
