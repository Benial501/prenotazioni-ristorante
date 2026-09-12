import Link from "next/link";
import { formatPrice } from "@/lib/money";
import { friendlyDayLabel, formatDateLong } from "@/lib/datetime";
import { OptionList } from "@/components/ui/OptionList";
import type { OrderView, RestaurantView } from "@/types";
import { Check } from "lucide-react";

/**
 * CONFERMA DELL'ORDINE
 * È l'ultima cosa che il cliente vede: deve rispondere subito a
 * "quando e dove ritiro, e quanto pago".
 */
export function OrderConfirmation({
  order,
  restaurant,
  today,
}: {
  order: OrderView;
  restaurant: RestaurantView;
  /** Data odierna nel fuso del ristorante, per scrivere "Oggi"/"Domani" */
  today: string;
}) {
  const dayLabel = friendlyDayLabel(order.pickupDate, today);
  const message = restaurant.messages.orderConfirmed.replace(
    "{ora}",
    order.pickupTime,
  );

  return (
    <div className="app-container max-w-2xl py-8 sm:py-12">
      {/* Esito */}
      <div className="rounded-3xl border border-line bg-surface p-6 text-center sm:p-8">
        <span
          aria-hidden="true"
          className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-accent-soft text-3xl text-accent"
        >
          <Check size={32} strokeWidth={2} />
        </span>
        <h1 className="mt-4 text-3xl">Ordine confermato</h1>
        <p className="mt-2 text-muted">
          Grazie {order.customer.firstName}, abbiamo ricevuto il tuo ordine.
        </p>

        <p className="mt-5 font-display text-4xl font-semibold tabular-nums">
          #{order.orderNumber}
        </p>
        <p className="text-sm text-faint">Numero ordine</p>
      </div>

      {/* Ritiro */}
      <div className="mt-4 rounded-3xl bg-brand p-6 text-brand-contrast sm:p-8">
        <p className="text-sm font-semibold uppercase tracking-wide opacity-85">
          Ritiro
        </p>
        <p className="mt-1 font-display text-4xl font-semibold tabular-nums">
          {dayLabel} · {order.pickupTime}
        </p>
        <p className="mt-1 opacity-85">{formatDateLong(order.pickupDate)}</p>

        <div className="mt-5 border-t border-white/25 pt-5">
          <p className="font-semibold">{restaurant.name}</p>
          <p className="opacity-90">{restaurant.address}</p>
          <p className="opacity-90">
            {restaurant.zipCode} {restaurant.city}
          </p>
          {restaurant.phone && (
            <a
              href={`tel:${restaurant.phone.replace(/\s/g, "")}`}
              className="mt-3 inline-flex h-11 items-center rounded-xl bg-white/15 px-4 font-semibold hover:bg-white/25"
            >
              Chiama il ristorante
            </a>
          )}
        </div>
      </div>

      <p className="mt-4 rounded-2xl bg-accent-soft px-5 py-4 text-center font-medium text-accent">
        {message}
      </p>

      {/* Riepilogo prodotti */}
      <section className="mt-4 rounded-3xl border border-line bg-surface p-6 sm:p-8">
        <h2 className="font-display text-xl">Riepilogo</h2>

        <ul className="mt-4 divide-y divide-[var(--color-line)]">
          {order.items.map((item) => (
            <li key={item.id} className="flex justify-between gap-4 py-3">
              <div className="min-w-0">
                <p className="font-medium">
                  <span className="tabular-nums">{item.quantity}×</span>{" "}
                  {item.productName}
                </p>
                <OptionList
                  options={item.options}
                  currency={restaurant.currency}
                  showPrices
                  className="mt-1"
                />
                {item.notes && (
                  <p className="mt-1 text-sm italic text-faint">«{item.notes}»</p>
                )}
              </div>
              <span className="shrink-0 font-semibold tabular-nums">
                {formatPrice(item.lineTotal, restaurant.currency)}
              </span>
            </li>
          ))}
        </ul>

        <dl className="mt-4 space-y-2 border-t border-line pt-4">
          <div className="flex justify-between text-[15px]">
            <dt className="text-muted">Subtotale</dt>
            <dd className="tabular-nums">
              {formatPrice(order.subtotal, restaurant.currency)}
            </dd>
          </div>
          {order.serviceFee > 0 && (
            <div className="flex justify-between text-[15px]">
              <dt className="text-muted">{restaurant.serviceFeeLabel}</dt>
              <dd className="tabular-nums">
                {formatPrice(order.serviceFee, restaurant.currency)}
              </dd>
            </div>
          )}
          <div className="flex justify-between text-lg font-semibold">
            <dt>Totale</dt>
            <dd className="tabular-nums">
              {formatPrice(order.total, restaurant.currency)}
            </dd>
          </div>
          <div className="flex justify-between pt-1 text-sm">
            <dt className="text-muted">Pagamento</dt>
            <dd className="font-medium">{order.paymentMethodLabel}</dd>
          </div>
        </dl>

        {order.notes && (
          <div className="mt-4 rounded-xl bg-canvas px-4 py-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-faint">
              Note
            </p>
            <p className="mt-1 text-sm">{order.notes}</p>
          </div>
        )}
      </section>

      <Link
        href={`/r/${restaurant.slug}/menu`}
        className="mt-6 flex h-14 w-full items-center justify-center rounded-xl border border-line bg-surface font-semibold transition-colors hover:bg-canvas-deep"
      >
        Torna al menu
      </Link>
    </div>
  );
}
