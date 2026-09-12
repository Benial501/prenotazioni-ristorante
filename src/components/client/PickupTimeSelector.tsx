"use client";

import { useEffect } from "react";
import type { PickupDay } from "@/lib/pickup-slots";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  SCELTA DEL GIORNO E DELL'ORARIO DI RITIRO
 *
 *  I giorni e gli orari arrivano già calcolati dal server tenendo conto
 *  di: giorni di apertura, fasce orarie, chiusure straordinarie,
 *  intervallo fra gli orari, tempo di preparazione e limite di ordini
 *  per orario. Qui si occupa solo di mostrarli.
 * ═══════════════════════════════════════════════════════════════════
 */

export type PickupSelection = { date: string; time: string };

export function PickupTimeSelector({
  days,
  value,
  onChange,
  emptyMessage,
  error,
}: {
  days: PickupDay[];
  value: PickupSelection | null;
  onChange: (selection: PickupSelection) => void;
  emptyMessage: string;
  error?: string;
}) {
  const selectableDays = days.filter((d) => d.hasAvailability);
  const activeDay =
    days.find((d) => d.date === value?.date) ?? selectableDays[0] ?? null;

  // Alla prima apertura preseleziona il primo giorno utile.
  useEffect(() => {
    if (value || !selectableDays[0]) return;
    const firstDay = selectableDays[0];
    const firstSlot = firstDay.slots.find((s) => s.status === "AVAILABLE");
    if (firstSlot) onChange({ date: firstDay.date, time: firstSlot.time });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectableDays.length]);

  if (selectableDays.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-xl">Orario di ritiro</h2>
        <p className="mt-3 rounded-xl bg-canvas px-4 py-3 text-muted">
          {emptyMessage}
        </p>
      </div>
    );
  }

  // Raggruppa gli orari per fascia (Pranzo / Cena) quando è indicata.
  const groups = new Map<string, typeof activeDay.slots>();
  for (const slot of activeDay?.slots ?? []) {
    const key = slot.rangeLabel || "";
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key)!.push(slot);
  }

  return (
    <div className="rounded-2xl border border-line bg-surface p-5">
      <h2 className="font-display text-xl">Orario di ritiro</h2>
      <p className="mt-1 text-sm text-muted">
        Scegli quando passi a ritirare. Prepariamo tutto per quel momento.
      </p>

      {error && (
        <p
          role="alert"
          className="mt-3 rounded-xl bg-[#fdf2f2] px-3.5 py-2.5 text-sm font-medium text-[#b91c1c]"
        >
          {error}
        </p>
      )}

      {/* Giorno */}
      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-semibold">Giorno</legend>
        <div className="no-scrollbar flex gap-2 overflow-x-auto pb-1">
          {days.map((day) => {
            const isActive = day.date === activeDay?.date;
            const disabled = !day.hasAvailability;
            return (
              <button
                key={day.date}
                type="button"
                disabled={disabled}
                aria-pressed={isActive}
                onClick={() => {
                  const first = day.slots.find((s) => s.status === "AVAILABLE");
                  if (first) onChange({ date: day.date, time: first.time });
                }}
                className={[
                  "flex shrink-0 flex-col items-start rounded-xl border px-4 py-2.5 text-left transition-colors",
                  isActive
                    ? "border-brand bg-brand text-brand-contrast"
                    : "border-line bg-surface hover:bg-canvas",
                  disabled ? "cursor-not-allowed opacity-45 hover:bg-surface" : "",
                ].join(" ")}
              >
                <span className="text-[15px] font-semibold">{day.label}</span>
                <span
                  className={`text-xs ${isActive ? "opacity-85" : "text-muted"}`}
                >
                  {day.closed
                    ? (day.closedReason ?? "Chiuso")
                    : day.hasAvailability
                      ? `${day.slots.filter((s) => s.status === "AVAILABLE").length} orari`
                      : "Completo"}
                </span>
              </button>
            );
          })}
        </div>
      </fieldset>

      {/* Orario */}
      <fieldset className="mt-5">
        <legend className="mb-2 text-sm font-semibold">Orario</legend>
        {[...groups.entries()].map(([label, slots]) => (
          <div key={label} className="mb-4 last:mb-0">
            {label && (
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-faint">
                {label}
              </p>
            )}
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-6">
              {slots.map((slot) => {
                const isSelected =
                  value?.date === activeDay?.date && value?.time === slot.time;
                const isFull = slot.status === "FULL";
                return (
                  <button
                    key={slot.time}
                    type="button"
                    disabled={isFull}
                    aria-pressed={isSelected}
                    onClick={() =>
                      activeDay &&
                      onChange({ date: activeDay.date, time: slot.time })
                    }
                    title={isFull ? "Orario completo" : undefined}
                    className={[
                      "h-11 rounded-xl border text-sm font-semibold tabular-nums transition-colors",
                      isSelected
                        ? "border-brand bg-brand text-brand-contrast"
                        : "border-line bg-surface hover:bg-canvas",
                      isFull
                        ? "cursor-not-allowed text-faint line-through opacity-50 hover:bg-surface"
                        : "",
                    ].join(" ")}
                  >
                    {slot.time}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </fieldset>

      {value && activeDay && (
        <p className="mt-4 rounded-xl bg-accent-soft px-4 py-3 text-sm font-medium text-accent">
          Ritiro {activeDay.label.toLowerCase()} alle{" "}
          <strong className="tabular-nums">{value.time}</strong> —{" "}
          {activeDay.longLabel}
        </p>
      )}
    </div>
  );
}
