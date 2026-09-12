"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { WEEKDAY_NAMES } from "@/lib/datetime";
import type { OpeningHourView } from "@/types";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  ORARI E RITIRI
 *
 *  Due cose in una schermata:
 *   1. quando il ristorante è aperto (anche con doppia fascia)
 *   2. con quali regole vengono proposti gli orari di ritiro
 *
 *  Da questi dati il sistema calcola da solo gli orari che il cliente
 *  vede al momento dell'ordine.
 * ═══════════════════════════════════════════════════════════════════
 */

type RangeDraft = { from: string; to: string; label: string };
type DayDraft = { weekday: number; closed: boolean; ranges: RangeDraft[] };

// Si parte dal lunedì, come su qualsiasi cartello di orari italiano.
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function HoursEditor({
  openingHours,
  pickup,
}: {
  openingHours: OpeningHourView[];
  pickup: {
    slotIntervalMinutes: number;
    preparationTimeMinutes: number;
    maxOrdersPerSlot: number;
    maxDaysAhead: number;
  };
}) {
  const router = useRouter();

  const [days, setDays] = useState<DayDraft[]>(() =>
    WEEK_ORDER.map((weekday) => {
      const rows = openingHours.filter((h) => h.weekday === weekday);
      const open = rows.filter((h) => !h.isClosed);
      return {
        weekday,
        closed: open.length === 0,
        ranges: open.map((h) => ({
          from: h.opensAt,
          to: h.closesAt,
          label: h.label,
        })),
      };
    }),
  );

  const [rules, setRules] = useState(pickup);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  function updateDay(weekday: number, patch: Partial<DayDraft>) {
    setDays((current) =>
      current.map((d) => (d.weekday === weekday ? { ...d, ...patch } : d)),
    );
  }

  function updateRange(
    weekday: number,
    index: number,
    patch: Partial<RangeDraft>,
  ) {
    setDays((current) =>
      current.map((d) =>
        d.weekday !== weekday
          ? d
          : {
              ...d,
              ranges: d.ranges.map((r, i) => (i === index ? { ...r, ...patch } : r)),
            },
      ),
    );
  }

  async function save() {
    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch("/api/admin/hours", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ days, pickup: rules }),
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setMessage({ ok: false, text: data.error ?? "Salvataggio non riuscito." });
        return;
      }
      setMessage({ ok: true, text: "Orari salvati. Sono già attivi sul sito." });
      router.refresh();
    } catch {
      setMessage({ ok: false, text: "Connessione non riuscita." });
    } finally {
      setSaving(false);
    }
  }

  const timeInput =
    "h-10 rounded-xl border border-line bg-surface px-3 text-[15px] tabular-nums";
  const numberInput =
    "h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-[15px]";

  return (
    <div className="max-w-3xl">
      {message && (
        <p
          role="alert"
          className={`mb-5 rounded-xl px-4 py-3 font-medium ${
            message.ok
              ? "border border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]"
              : "border border-[#f1c9c9] bg-[#fdf2f2] text-[#b91c1c]"
          }`}
        >
          {message.text}
        </p>
      )}

      {/* ── Giorni e fasce orarie ───────────────────────────────── */}
      <section data-guide="apertura" className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-xl">Giorni e orari di apertura</h2>
        <p className="mt-1 text-sm text-muted">
          Puoi indicare due fasce nello stesso giorno, per esempio pranzo e cena.
        </p>

        <ul className="mt-5 divide-y divide-[var(--color-line)]">
          {days.map((day) => (
            <li key={day.weekday} className="py-4 first:pt-0 last:pb-0">
              <div className="flex flex-wrap items-center gap-3">
                <span className="w-28 font-semibold">
                  {WEEKDAY_NAMES[day.weekday]}
                </span>

                <label className="flex items-center gap-2 text-sm">
                  <input
                    type="checkbox"
                    checked={!day.closed}
                    onChange={(e) =>
                      updateDay(day.weekday, {
                        closed: !e.target.checked,
                        ranges:
                          e.target.checked && day.ranges.length === 0
                            ? [{ from: "18:00", to: "22:30", label: "Cena" }]
                            : day.ranges,
                      })
                    }
                    className="h-5 w-5 accent-[var(--brand)]"
                  />
                  {day.closed ? (
                    <span className="text-muted">Chiuso</span>
                  ) : (
                    <span>Aperto</span>
                  )}
                </label>
              </div>

              {!day.closed && (
                <div className="mt-3 space-y-2 pl-0 sm:pl-31">
                  {day.ranges.map((range, index) => (
                    <div key={index} className="flex flex-wrap items-center gap-2">
                      <input
                        type="time"
                        value={range.from}
                        onChange={(e) =>
                          updateRange(day.weekday, index, { from: e.target.value })
                        }
                        aria-label={`Apertura ${WEEKDAY_NAMES[day.weekday]}`}
                        className={timeInput}
                      />
                      <span className="text-muted">→</span>
                      <input
                        type="time"
                        value={range.to}
                        onChange={(e) =>
                          updateRange(day.weekday, index, { to: e.target.value })
                        }
                        aria-label={`Chiusura ${WEEKDAY_NAMES[day.weekday]}`}
                        className={timeInput}
                      />
                      <input
                        value={range.label}
                        onChange={(e) =>
                          updateRange(day.weekday, index, { label: e.target.value })
                        }
                        aria-label="Nome della fascia"
                        placeholder="Pranzo / Cena"
                        className="h-10 w-32 rounded-xl border border-line bg-surface px-3 text-sm"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          updateDay(day.weekday, {
                            ranges: day.ranges.filter((_, i) => i !== index),
                          })
                        }
                        aria-label="Elimina fascia oraria"
                        className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-[#fdf2f2] hover:text-[#b91c1c]"
                      >
                        ×
                      </button>
                    </div>
                  ))}

                  <button
                    type="button"
                    onClick={() =>
                      updateDay(day.weekday, {
                        ranges: [
                          ...day.ranges,
                          { from: "12:00", to: "14:30", label: "Pranzo" },
                        ],
                      })
                    }
                    className="h-9 rounded-xl border border-dashed border-line px-3 text-sm font-semibold text-muted hover:bg-canvas"
                  >
                    + Aggiungi una fascia
                  </button>
                </div>
              )}
            </li>
          ))}
        </ul>
      </section>

      {/* ── Regole degli orari di ritiro ────────────────────────── */}
      <section data-guide="ritiri" className="mt-5 rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-xl">Orari di ritiro</h2>
        <p className="mt-1 text-sm text-muted">
          Da qui decidi quali orari vede il cliente quando ordina.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="h-intervallo" className="mb-1 block text-sm font-semibold">
              Ogni quanti minuti proporre un orario
            </label>
            <input
              id="h-intervallo"
              type="number"
              min={5}
              max={120}
              step={5}
              value={rules.slotIntervalMinutes}
              onChange={(e) =>
                setRules({ ...rules, slotIntervalMinutes: Number(e.target.value) })
              }
              className={numberInput}
            />
            <p className="mt-1 text-xs text-muted">
              Con 15 il cliente vede 18:00, 18:15, 18:30…
            </p>
          </div>

          <div>
            <label
              htmlFor="h-preparazione"
              className="mb-1 block text-sm font-semibold"
            >
              Minuti di preparazione
            </label>
            <input
              id="h-preparazione"
              type="number"
              min={0}
              max={600}
              step={5}
              value={rules.preparationTimeMinutes}
              onChange={(e) =>
                setRules({
                  ...rules,
                  preparationTimeMinutes: Number(e.target.value),
                })
              }
              className={numberInput}
            />
            <p className="mt-1 text-xs text-muted">
              Il primo orario disponibile è fra {rules.preparationTimeMinutes}{" "}
              minuti: nessuno può chiedere un ritiro troppo ravvicinato.
            </p>
          </div>

          <div>
            <label htmlFor="h-max-slot" className="mb-1 block text-sm font-semibold">
              Massimo ordini per orario
            </label>
            <input
              id="h-max-slot"
              type="number"
              min={0}
              max={200}
              value={rules.maxOrdersPerSlot}
              onChange={(e) =>
                setRules({ ...rules, maxOrdersPerSlot: Number(e.target.value) })
              }
              className={numberInput}
            />
            <p className="mt-1 text-xs text-muted">
              Serve a non intasare la cucina. Scrivi 0 per non mettere limiti.
            </p>
          </div>

          <div>
            <label htmlFor="h-giorni" className="mb-1 block text-sm font-semibold">
              Giorni prenotabili in anticipo
            </label>
            <input
              id="h-giorni"
              type="number"
              min={1}
              max={30}
              value={rules.maxDaysAhead}
              onChange={(e) =>
                setRules({ ...rules, maxDaysAhead: Number(e.target.value) })
              }
              className={numberInput}
            />
            <p className="mt-1 text-xs text-muted">
              1 = solo oggi · 2 = oggi e domani · 3 = anche dopodomani
            </p>
          </div>
        </div>
      </section>

      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] mt-5 border-t border-line bg-canvas/95 py-4 backdrop-blur lg:bottom-0">
        <Button size="lg" onClick={save} disabled={saving}>
          {saving ? "Salvataggio…" : "Salva orari"}
        </Button>
      </div>
    </div>
  );
}
