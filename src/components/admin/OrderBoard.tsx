"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { OrderCard } from "./OrderCard";
import { MobileOrderCard } from "./MobileOrderCard";
import type { OrderStatus, OrderView } from "@/types";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  SCHERMATA ORDINI
 *
 *  Si aggiorna da sola ogni 10 secondi, così il ristoratore vede
 *  arrivare i nuovi ordini senza premere nulla.
 *
 *  NOTA TECNICA: la BETA usa un semplice controllo periodico. È
 *  affidabile e non richiede alcuna infrastruttura. Per la versione PRO
 *  si può passare a una connessione in tempo reale (SSE o WebSocket)
 *  senza toccare il resto della schermata: cambia solo come arrivano
 *  i dati dentro `loadOrders`.
 * ═══════════════════════════════════════════════════════════════════
 */

const REFRESH_MS = 10_000;

type Filter = "ATTIVI" | "TUTTI" | OrderStatus;

const FILTERS: { id: Filter; label: string }[] = [
  { id: "ATTIVI", label: "Ordini attivi" },
  { id: "NUOVO", label: "Da confermare" },
  { id: "IN_PREPARAZIONE", label: "Confermati" },
  { id: "TUTTI", label: "Tutti" },
];

export function OrderBoard({
  initialOrders,
  currency,
  today,
}: {
  initialOrders: OrderView[];
  currency: string;
  today: string;
}) {
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState<Filter>("ATTIVI");
  const [busyId, setBusyId] = useState<string | null>(null);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());
  const [soundOn, setSoundOn] = useState(false);
  const knownIds = useRef(new Set(initialOrders.map((o) => o.id)));

  const loadOrders = useCallback(
    async (current: Filter) => {
      const query = current === "TUTTI" ? "" : `?status=${current}`;
      try {
        const response = await fetch(`/api/admin/orders${query}`, {
          cache: "no-store",
        });
        if (!response.ok) return;
        const data = await response.json();
        const next: OrderView[] = data.orders ?? [];

        // Segnale acustico quando arriva un ordine mai visto prima
        const hasNew = next.some(
          (o) => !knownIds.current.has(o.id) && o.status === "NUOVO",
        );
        for (const o of next) knownIds.current.add(o.id);
        if (hasNew && soundOn) playChime();

        setOrders(next);
        setLastUpdate(new Date());
      } catch {
        // Rete non disponibile: si riprova al giro successivo.
      }
    },
    [soundOn],
  );

  // Aggiornamento periodico
  useEffect(() => {
    loadOrders(filter);
    const timer = window.setInterval(() => loadOrders(filter), REFRESH_MS);
    return () => window.clearInterval(timer);
  }, [filter, loadOrders]);

  async function changeStatus(orderId: string, status: OrderStatus) {
    setBusyId(orderId);
    // Aggiornamento immediato sullo schermo, poi conferma dal server
    setOrders((current) =>
      current.map((o) => (o.id === orderId ? { ...o, status } : o)),
    );
    try {
      await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
    } finally {
      setBusyId(null);
      loadOrders(filter);
    }
  }

  function printOrder(orderId: string) {
    // La pagina di stampa apre da sola la finestra di stampa (?auto=1)
    window.open(`/admin/ordini/${orderId}/stampa?auto=1`, "_blank", "noopener");
    fetch(`/api/admin/orders/${orderId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ printed: true }),
    }).catch(() => {});
  }

  const counts = {
    NUOVO: orders.filter((o) => o.status === "NUOVO").length,
  };

  return (
    <div>
      {/* Filtri e stato dell'aggiornamento */}
      <div className="mb-5 hidden flex-wrap items-center gap-3 lg:flex">
        <div className="no-scrollbar flex gap-2 overflow-x-auto">
          {FILTERS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setFilter(item.id)}
              aria-pressed={filter === item.id}
              className={[
                "shrink-0 rounded-full border px-4 py-2 text-sm font-semibold transition-colors",
                filter === item.id
                  ? "border-brand bg-brand text-brand-contrast"
                  : "border-line bg-surface hover:bg-canvas-deep",
              ].join(" ")}
            >
              {item.label}
              {item.id === "NUOVO" && counts.NUOVO > 0 && (
                <span className="ml-1.5 tabular-nums">({counts.NUOVO})</span>
              )}
            </button>
          ))}
        </div>

        <div className="ml-auto flex items-center gap-3 text-xs text-muted">
          <label className="flex cursor-pointer items-center gap-2">
            <input
              type="checkbox"
              checked={soundOn}
              onChange={(e) => setSoundOn(e.target.checked)}
              className="h-4 w-4 accent-[var(--brand)]"
            />
            Avviso sonoro
          </label>
          <span aria-live="polite">
            Aggiornato alle{" "}
            {lastUpdate.toLocaleTimeString("it-IT", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
            })}
          </span>
        </div>
      </div>

      {orders.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-line bg-surface p-12 text-center">
          <p className="text-lg font-medium">Nessun ordine in questa vista</p>
          <p className="mt-1 text-muted">
            I nuovi ordini compaiono qui automaticamente.
          </p>
        </div>
      ) : (
        <>
        <div className="grid gap-3 lg:hidden">
          {orders.map((order) => (
            <MobileOrderCard key={order.id} order={order} currency={currency} today={today} busy={busyId === order.id} onConfirm={() => changeStatus(order.id, "IN_PREPARAZIONE")} onPrint={() => printOrder(order.id)} />
          ))}
        </div>
        <div className="hidden gap-4 lg:grid xl:grid-cols-2">
          {orders.map((order) => (
            <OrderCard
              key={order.id}
              order={order}
              currency={currency}
              today={today}
              busy={busyId === order.id}
              onChangeStatus={(status) => changeStatus(order.id, status)}
              onPrint={() => printOrder(order.id)}
            />
          ))}
        </div>
        </>
      )}

      <p className="mt-6 hidden text-xs text-faint lg:block">
        La pagina si aggiorna automaticamente ogni {REFRESH_MS / 1000} secondi.
      </p>
    </div>
  );
}

/** Breve segnale acustico generato dal browser: nessun file audio da caricare. */
function playChime() {
  try {
    const context = new (window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext })
        .webkitAudioContext)();
    const oscillator = context.createOscillator();
    const gain = context.createGain();
    oscillator.connect(gain);
    gain.connect(context.destination);
    oscillator.frequency.value = 880;
    gain.gain.setValueAtTime(0.15, context.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.6);
    oscillator.start();
    oscillator.stop(context.currentTime + 0.6);
  } catch {
    /* il browser può bloccare l'audio finché non si interagisce: pazienza */
  }
}
