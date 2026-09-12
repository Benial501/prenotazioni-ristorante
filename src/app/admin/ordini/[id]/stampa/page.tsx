import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireAdminPageRestaurant } from "@/lib/admin-auth";
import { toRestaurantView } from "@/lib/restaurant";
import { getOrderById, RESTAURANT_TIMEZONE } from "@/lib/orders";
import { getZonedNow } from "@/lib/datetime";
import { PrintOrder } from "@/components/admin/PrintOrder";
import { PrintTrigger, PrintButton } from "@/components/admin/PrintTrigger";

export const metadata: Metadata = { title: "Comanda" };
export const dynamic = "force-dynamic";

/**
 * PAGINA DI STAMPA DELLA COMANDA.
 * Tutto ciò che ha la classe `no-print` sparisce quando si stampa:
 * sulla carta finisce solo la comanda.
 */
export default async function PrintOrderPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ auto?: string }>;
}) {
  const { id } = await params;
  const { auto } = await searchParams;

  const record = await requireAdminPageRestaurant();
  const restaurant = toRestaurantView(record);
  const order = await getOrderById(record.id, id, restaurant.paymentMethods);

  if (!order) notFound();

  const today = getZonedNow(RESTAURANT_TIMEZONE).date;

  return (
    <div className="print-page min-h-dvh bg-canvas-deep py-6">
      <PrintTrigger auto={auto === "1"} />

      {/* Barra di controllo: non viene stampata */}
      <div className="no-print mx-auto mb-6 flex max-w-2xl flex-wrap items-center justify-between gap-3 px-4">
        <div>
          <h1 className="text-2xl">Comanda ordine #{order.orderNumber}</h1>
          <p className="text-sm text-muted">
            Anteprima in scala reale (80 mm). Premi &laquo;Stampa comanda&raquo;
            e scegli la stampante della cucina.
          </p>
        </div>
        <div className="flex gap-2">
          <PrintButton />
          <Link
            href="/admin/ordini"
            className="flex h-12 items-center rounded-xl border border-line bg-surface px-5 font-semibold"
          >
            Torna agli ordini
          </Link>
        </div>
      </div>

      {/* Anteprima con l'aspetto di uno scontrino */}
      <div className="print-page mx-auto w-fit shadow-[var(--shadow-lift)]">
        <PrintOrder order={order} restaurant={restaurant} today={today} />
      </div>

      <p className="no-print mx-auto mt-6 max-w-2xl px-4 text-center text-xs leading-relaxed text-muted">
        Suggerimento: nelle impostazioni di stampa del browser imposta i
        margini su &laquo;Nessuno&raquo; e disattiva intestazioni e piè di
        pagina. Per le stampanti da 58 mm modifica la variabile
        <code className="mx-1 rounded bg-surface px-1">--comanda-width</code>
        in <code>src/app/globals.css</code>.
      </p>
    </div>
  );
}
