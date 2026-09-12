import { formatPrice } from "@/lib/money";
import { formatDateLong, formatDateTimeCompact, friendlyDayLabel } from "@/lib/datetime";
import type { OrderView, RestaurantView } from "@/types";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  COMANDA DA STAMPARE
 *
 *  Pensata per una stampante termica da 80 mm (larghezza stampabile
 *  ~72 mm), la più diffusa in cucina e in cassa. Carattere a spaziatura
 *  fissa, tutto maiuscolo, nessun colore: massima leggibilità anche su
 *  carta di bassa qualità.
 *
 *  Le regole di stampa (formato pagina, margini, cosa nascondere) sono
 *  nel blocco "@media print" di src/app/globals.css.
 *
 *  PER MODIFICARE LA COMANDA: agisci su questo file per il contenuto e
 *  su globals.css per larghezza e margini (--comanda-width).
 * ═══════════════════════════════════════════════════════════════════
 */

const SEPARATOR = "--------------------------------";

export function PrintOrder({
  order,
  restaurant,
  today,
}: {
  order: OrderView;
  restaurant: RestaurantView;
  today: string;
}) {
  return (
    <div className="comanda mx-auto w-[76mm] bg-white p-3 font-mono text-[13px] leading-tight text-black">
      {/* ── Intestazione ─────────────────────────────────────────── */}
      <pre className="whitespace-pre-wrap break-words">{SEPARATOR}</pre>
      <div className="py-1 text-center">
        <p className="text-[17px] font-bold uppercase tracking-wide">
          {restaurant.name}
        </p>
        <p className="text-[19px] font-bold">ORDINE #{order.orderNumber}</p>
      </div>
      <pre className="whitespace-pre-wrap break-words">{SEPARATOR}</pre>

      {/* ── Ritiro ───────────────────────────────────────────────── */}
      <div className="py-2">
        <p className="font-bold">RITIRO:</p>
        <p className="text-[24px] font-bold leading-none">{order.pickupTime}</p>
        <p className="uppercase">
          {friendlyDayLabel(order.pickupDate, today)} —{" "}
          {formatDateLong(order.pickupDate)}
        </p>
      </div>

      {/* ── Cliente ──────────────────────────────────────────────── */}
      <div className="pb-2">
        <p className="font-bold">CLIENTE:</p>
        <p className="uppercase">
          {order.customer.firstName} {order.customer.lastName}
        </p>
        <p className="mt-1 font-bold">TEL:</p>
        <p>{order.customer.phone}</p>
      </div>

      <pre className="whitespace-pre-wrap break-words">{SEPARATOR}</pre>

      {/* ── Prodotti ─────────────────────────────────────────────── */}
      <div className="py-2">
        {order.items.map((item) => (
          <div key={item.id} className="comanda-item mb-3 last:mb-0">
            <p className="text-[15px] font-bold uppercase">
              {item.quantity}x {item.productName}
            </p>

            {/* Varianti: sulla riga sotto, rientrate */}
            {item.options
              .filter((o) => o.type === "VARIANT" || o.type === "CHOICE")
              .map((option) => (
                <p key={option.id} className="pl-4 font-bold uppercase">
                  {option.name}
                </p>
              ))}

            {/* Aggiunte */}
            {item.options
              .filter((o) => o.type === "EXTRA")
              .map((option) => (
                <p key={option.id} className="pl-4 uppercase">
                  + {option.name}
                </p>
              ))}

            {/* Rimozioni: le più importanti da non sbagliare */}
            {item.options
              .filter((o) => o.type === "REMOVAL")
              .map((option) => (
                <p key={option.id} className="pl-4 font-bold uppercase">
                  - SENZA {option.name}
                </p>
              ))}

            {item.notes && (
              <p className="mt-1 pl-4 font-bold uppercase">** {item.notes} **</p>
            )}
          </div>
        ))}
      </div>

      <pre className="whitespace-pre-wrap break-words">{SEPARATOR}</pre>

      {/* ── Note dell'ordine ─────────────────────────────────────── */}
      {order.notes && (
        <>
          <div className="py-2">
            <p className="font-bold">NOTE:</p>
            <p className="uppercase">{order.notes}</p>
          </div>
          <pre className="whitespace-pre-wrap break-words">{SEPARATOR}</pre>
        </>
      )}

      {/* ── Totale ───────────────────────────────────────────────── */}
      <div className="py-2">
        <div className="flex justify-between">
          <span>SUBTOTALE</span>
          <span>{formatPrice(order.subtotal, restaurant.currency)}</span>
        </div>
        {order.serviceFee > 0 && (
          <div className="flex justify-between">
            <span className="uppercase">{restaurant.serviceFeeLabel}</span>
            <span>{formatPrice(order.serviceFee, restaurant.currency)}</span>
          </div>
        )}
        <div className="mt-1 flex justify-between text-[17px] font-bold">
          <span>TOTALE</span>
          <span>{formatPrice(order.total, restaurant.currency)}</span>
        </div>

        <p className="mt-2 font-bold">PAGAMENTO:</p>
        <p className="uppercase">{order.paymentMethodLabel}</p>
      </div>

      <pre className="whitespace-pre-wrap break-words">{SEPARATOR}</pre>

      {/* ── Coda: ripetizione dei dati essenziali ────────────────── */}
      <div className="py-2 text-center">
        <p className="text-[17px] font-bold">ORDINE #{order.orderNumber}</p>
        <p className="text-[17px] font-bold">RITIRO {order.pickupTime}</p>
      </div>

      <pre className="whitespace-pre-wrap break-words">{SEPARATOR}</pre>

      <p className="pt-2 text-center text-[11px]">
        {restaurant.address} — {restaurant.city}
        <br />
        {restaurant.phone}
        <br />
        Stampato il {formatDateTimeCompact(new Date())}
      </p>
    </div>
  );
}
