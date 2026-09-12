"use client";

import { useState } from "react";
import { formatPrice } from "@/lib/money";
import { friendlyDayLabel } from "@/lib/datetime";
import { OptionList } from "@/components/ui/OptionList";
import type { OrderView } from "@/types";
import { Check, Printer } from "lucide-react";

export function MobileOrderCard({ order, currency, today, busy, onConfirm, onPrint }: { order: OrderView; currency: string; today: string; busy: boolean; onConfirm: () => void; onPrint: () => void }) {
  const [expanded, setExpanded] = useState(false);
  const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return <article className={`overflow-hidden rounded-2xl border bg-surface ${order.status === "NUOVO" ? "border-brand shadow-[var(--shadow-soft)]" : "border-line"}`}>
    <div className="p-4">
      <header className="flex items-start justify-between gap-3">
        <div className="min-w-0"><p className="text-xs font-semibold text-muted">Ordine #{order.orderNumber}</p><p className="mt-1 truncate text-lg font-bold">{order.customer.firstName} {order.customer.lastName}</p><a href={`tel:${order.customer.phone.replace(/\s/g, "")}`} className="text-sm font-semibold text-brand">{order.customer.phone}</a></div>
        <div className="shrink-0 rounded-2xl bg-brand-soft px-4 py-2 text-center"><p className="text-xs font-semibold text-brand">Ritiro</p><p className="text-3xl font-bold tabular-nums text-brand">{order.pickupTime}</p><p className="text-xs text-muted">{friendlyDayLabel(order.pickupDate, today)}</p></div>
      </header>
      <p className="mt-3 line-clamp-2 text-sm text-muted"><strong className="text-ink">{quantity} {quantity === 1 ? "prodotto" : "prodotti"}:</strong> {order.items.map((item) => `${item.quantity}× ${item.productName}`).join(", ")}</p>
      {order.status === "NUOVO" ? <button type="button" disabled={busy} onClick={onConfirm} className="mt-4 h-12 w-full rounded-xl bg-brand px-4 font-bold text-brand-contrast disabled:opacity-60">{busy ? "Conferma…" : "Conferma ricevuto"}</button> : <p className="mt-4 flex items-center justify-center gap-2 rounded-xl bg-accent-soft px-4 py-3 text-center font-bold text-accent"><Check size={18} aria-hidden="true" />Ordine confermato</p>}
      <button type="button" onClick={() => setExpanded((value) => !value)} aria-expanded={expanded} className="mt-2 h-10 w-full text-sm font-semibold text-muted">{expanded ? "Nascondi dettagli" : "Vedi dettagli"}</button>
    </div>
    {expanded && <div className="border-t border-line bg-canvas px-4 py-4">
      <ul className="space-y-3">{order.items.map((item) => <li key={item.id}><div className="flex justify-between gap-3"><strong>{item.quantity}× {item.productName}</strong><span>{formatPrice(item.lineTotal, currency)}</span></div><OptionList options={item.options} currency={currency} showPrices className="mt-1" />{item.notes && <p className="mt-1 text-sm text-muted">Nota: {item.notes}</p>}</li>)}</ul>
      {order.notes && <p className="mt-3 rounded-xl bg-surface p-3 text-sm"><strong>Nota cliente:</strong> {order.notes}</p>}
      <div className="mt-4 flex items-center justify-between border-t border-line pt-3"><strong>Totale</strong><strong className="text-lg">{formatPrice(order.total, currency)}</strong></div>
      <button type="button" onClick={onPrint} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-line bg-surface font-semibold"><Printer size={18} aria-hidden="true" />Stampa comanda</button>
    </div>}
  </article>;
}
