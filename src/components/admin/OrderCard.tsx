"use client";

import { formatPrice } from "@/lib/money";
import { formatDateTimeCompact, friendlyDayLabel } from "@/lib/datetime";
import { OptionList } from "@/components/ui/OptionList";
import {
  ORDER_STATUS_LABELS,
  ORDER_STATUS_STYLES,
  nextAction,
} from "@/lib/order-status";
import type { OrderStatus, OrderView } from "@/types";
import { Printer, NotebookPen } from "lucide-react";

/**
 * Scheda di un singolo ordine nell'area ristorante.
 * Priorità di lettura: ORARIO DI RITIRO → prodotti e personalizzazioni
 * → cliente. È l'ordine in cui servono in cucina.
 */
export function OrderCard({
  order,
  currency,
  today,
  onChangeStatus,
  onPrint,
  busy = false,
}: {
  order: OrderView;
  currency: string;
  today: string;
  onChangeStatus: (status: OrderStatus) => void;
  onPrint: () => void;
  busy?: boolean;
}) {
  const action = nextAction(order.status);

  return (
    <article
      className={`overflow-hidden rounded-2xl border bg-surface p-4 sm:p-5 ${
        order.status === "NUOVO" ? "border-[#c7d7fe] shadow-[var(--shadow-soft)]" : "border-line"
      }`}
    >
      {/* Intestazione: l'orario è l'informazione più urgente. */}
      <header className="grid grid-cols-[1fr_auto] items-start gap-3 border-b border-line pb-4">
        <div>
          <p className="font-display text-2xl font-semibold tabular-nums">
            #{order.orderNumber}
          </p>
          <p className="text-xs text-faint">
            Ricevuto {formatDateTimeCompact(new Date(order.createdAt))}
          </p>
        </div>

        <div className="row-span-2 rounded-2xl bg-brand-soft px-4 py-3 text-center">
          <p className="text-xs font-semibold text-brand">Da preparare per</p>
          <p className="font-display text-4xl font-bold tabular-nums text-brand">
            {order.pickupTime}
          </p>
          <p className="text-xs text-muted">
            {friendlyDayLabel(order.pickupDate, today)}
          </p>
        </div>

        <span className={`w-fit rounded-full border px-3 py-1 text-xs font-semibold ${ORDER_STATUS_STYLES[order.status]}`}>
          {ORDER_STATUS_LABELS[order.status]}
        </span>
      </header>

      {/* Cliente */}
      <div className="grid gap-2 border-b border-line py-3 sm:grid-cols-2">
        <p className="text-base">
          <span className="block text-xs text-faint">Cliente</span>
          <span className="font-bold">
            {order.customer.firstName} {order.customer.lastName}
          </span>
        </p>
        <p className="text-base">
          <span className="block text-xs text-faint">Telefono</span>
          <a
            href={`tel:${order.customer.phone.replace(/\s/g, "")}`}
            className="font-semibold text-brand hover:underline"
          >
            {order.customer.phone}
          </a>
        </p>
      </div>

      {/* Prodotti */}
      <ul className="divide-y divide-[var(--color-line)] py-1">
        {order.items.map((item) => (
          <li key={item.id} className="flex justify-between gap-4 py-2.5">
            <div className="min-w-0">
              <p className="font-semibold">
                <span className="tabular-nums">{item.quantity}×</span>{" "}
                {item.productName}
              </p>
              <OptionList
                options={item.options}
                currency={currency}
                showPrices
                className="mt-1"
              />
              {item.notes && (
                <p className="mt-1 rounded-lg bg-[#fff7ed] px-2.5 py-1 text-sm font-medium text-[#b45309]">
                  <NotebookPen size={15} className="mr-1 inline-block" aria-hidden="true" />{item.notes}
                </p>
              )}
            </div>
            <span className="shrink-0 tabular-nums text-muted">
              {formatPrice(item.lineTotal, currency)}
            </span>
          </li>
        ))}
      </ul>

      {/* Note generali dell'ordine */}
      {order.notes && (
        <div className="mt-2 rounded-xl bg-[#fff7ed] px-3.5 py-2.5">
          <p className="text-xs font-semibold uppercase tracking-wide text-[#b45309]">
            Note del cliente
          </p>
          <p className="mt-0.5 text-sm font-medium text-[#92400e]">{order.notes}</p>
        </div>
      )}

      {/* Totale */}
      <div className="mt-3 flex items-center justify-between border-t border-line pt-3">
        <span className="text-sm text-muted">
          Pagamento: <strong className="text-ink">{order.paymentMethodLabel}</strong>
        </span>
        <span className="font-display text-xl font-semibold tabular-nums">
          {formatPrice(order.total, currency)}
        </span>
      </div>

      {/* Azioni */}
      <div className="mt-4 flex flex-wrap gap-2">
        {action && (
          <button
            type="button"
            disabled={busy}
            onClick={() => onChangeStatus(action.next)}
            className="h-11 flex-1 rounded-xl bg-brand px-4 font-semibold text-brand-contrast transition-colors hover:bg-brand-dark disabled:opacity-50"
          >
            {action.label}
          </button>
        )}

        <button
          type="button"
          onClick={onPrint}
          className="inline-flex h-11 items-center gap-2 rounded-xl border border-line bg-surface px-4 font-semibold transition-colors hover:bg-canvas-deep"
        >
          <Printer size={18} aria-hidden="true" /> Stampa comanda
          {order.printedAt && (
            <span className="ml-1.5 text-xs font-normal text-faint">
              (già stampata)
            </span>
          )}
        </button>

      </div>
    </article>
  );
}
