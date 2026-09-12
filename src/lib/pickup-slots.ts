import {
  addDays,
  friendlyDayLabel,
  formatDateLong,
  minutesToTime,
  timeToMinutes,
  weekdayOf,
  type ZonedNow,
} from "./datetime";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  GENERAZIONE DEGLI ORARI DI RITIRO
 *
 *  Funzione pura: riceve le regole del ristorante e restituisce i
 *  giorni con i relativi orari selezionabili. Viene usata sia dall'API
 *  che mostra gli orari al cliente, sia dalla validazione dell'ordine,
 *  così le due cose non possono mai divergere.
 *
 *  Regole applicate:
 *   • giorni di apertura (giorni senza fasce = chiuso)
 *   • fasce orarie multiple nello stesso giorno (pranzo + cena)
 *   • chiusure straordinarie
 *   • intervallo fra gli orari (slotIntervalMinutes)
 *   • tempo di preparazione (nessun orario troppo ravvicinato)
 *   • orari già passati esclusi
 *   • limite di ordini per singolo orario
 *   • quanti giorni in avanti si può prenotare
 * ═══════════════════════════════════════════════════════════════════
 */

export type OpeningRangeInput = {
  weekday: number;
  opensAt: string;
  closesAt: string;
  label?: string;
};

export type PickupRules = {
  slotIntervalMinutes: number;
  preparationTimeMinutes: number;
  /** 0 = nessun limite */
  maxOrdersPerSlot: number;
  maxDaysAhead: number;
};

export type SlotStatus = "AVAILABLE" | "FULL";

export type PickupSlot = {
  /** "19:30" */
  time: string;
  status: SlotStatus;
  /** Etichetta della fascia oraria di appartenenza, es. "Cena" */
  rangeLabel: string;
};

export type PickupDay = {
  /** "2026-08-30" */
  date: string;
  /** "Oggi" | "Domani" | "Sab 30 ago" */
  label: string;
  /** "sabato 30 agosto" */
  longLabel: string;
  weekday: number;
  isToday: boolean;
  /** Il ristorante è chiuso quel giorno */
  closed: boolean;
  /** Motivo della chiusura, se presente */
  closedReason?: string;
  slots: PickupSlot[];
  /** true se esiste almeno un orario ancora selezionabile */
  hasAvailability: boolean;
};

export type GeneratePickupDaysInput = {
  now: ZonedNow;
  openingHours: OpeningRangeInput[];
  /** Chiusure straordinarie: { "2026-12-25": "Natale" } */
  closures?: Record<string, string>;
  rules: PickupRules;
  /**
   * Ordini già presenti per ogni slot, indicizzati come "2026-08-30 19:30".
   * Serve per applicare il limite maxOrdersPerSlot.
   */
  bookedCounts?: Record<string, number>;
};

/** Chiave usata per contare gli ordini di uno slot. */
export function slotKey(date: string, time: string): string {
  return `${date} ${time}`;
}

export function generatePickupDays({
  now,
  openingHours,
  closures = {},
  rules,
  bookedCounts = {},
}: GeneratePickupDaysInput): PickupDay[] {
  const interval = Math.max(5, rules.slotIntervalMinutes || 15);
  const daysAhead = Math.max(1, rules.maxDaysAhead || 1);
  const days: PickupDay[] = [];

  for (let offset = 0; offset < daysAhead; offset++) {
    const date = addDays(now.date, offset);
    const weekday = weekdayOf(date);
    const isToday = offset === 0;

    const base = {
      date,
      label: friendlyDayLabel(date, now.date),
      longLabel: formatDateLong(date),
      weekday,
      isToday,
    };

    // Chiusura straordinaria (ferie, festività)
    if (closures[date]) {
      days.push({
        ...base,
        closed: true,
        closedReason: closures[date],
        slots: [],
        hasAvailability: false,
      });
      continue;
    }

    const ranges = openingHours
      .filter((r) => r.weekday === weekday)
      .sort((a, b) => timeToMinutes(a.opensAt) - timeToMinutes(b.opensAt));

    if (ranges.length === 0) {
      days.push({
        ...base,
        closed: true,
        closedReason: "Chiuso",
        slots: [],
        hasAvailability: false,
      });
      continue;
    }

    // Il primo orario possibile oggi è "adesso + tempo di preparazione".
    const earliest = isToday ? now.minutes + rules.preparationTimeMinutes : 0;

    const slots: PickupSlot[] = [];
    const seen = new Set<string>();

    for (const range of ranges) {
      const opens = timeToMinutes(range.opensAt);
      const closes = timeToMinutes(range.closesAt);
      if (closes <= opens) continue; // fascia non valida: la ignoriamo

      // Gli orari sono allineati alla griglia che parte dall'apertura:
      // 18:00, 18:15, 18:30 ... fino all'orario di chiusura compreso.
      let cursor = opens;
      if (earliest > cursor) {
        const steps = Math.ceil((earliest - opens) / interval);
        cursor = opens + steps * interval;
      }

      for (; cursor <= closes; cursor += interval) {
        const time = minutesToTime(cursor);
        if (seen.has(time)) continue;
        seen.add(time);

        const booked = bookedCounts[slotKey(date, time)] ?? 0;
        const isFull =
          rules.maxOrdersPerSlot > 0 && booked >= rules.maxOrdersPerSlot;

        slots.push({
          time,
          status: isFull ? "FULL" : "AVAILABLE",
          rangeLabel: range.label ?? "",
        });
      }
    }

    slots.sort((a, b) => timeToMinutes(a.time) - timeToMinutes(b.time));

    days.push({
      ...base,
      closed: false,
      slots,
      hasAvailability: slots.some((s) => s.status === "AVAILABLE"),
    });
  }

  return days;
}

/**
 * Controlla che una coppia giorno/orario sia realmente prenotabile.
 * Viene richiamata al momento della creazione dell'ordine: non ci si
 * fida mai di quello che arriva dal browser.
 */
export function isSlotSelectable(
  days: PickupDay[],
  date: string,
  time: string,
): { ok: true } | { ok: false; error: string } {
  const day = days.find((d) => d.date === date);
  if (!day) {
    return {
      ok: false,
      error: "Il giorno di ritiro selezionato non è più disponibile.",
    };
  }
  if (day.closed) {
    return { ok: false, error: `Il ${day.longLabel} siamo chiusi.` };
  }
  const slot = day.slots.find((s) => s.time === time);
  if (!slot) {
    return {
      ok: false,
      error: `L'orario ${time} non è più disponibile. Scegline un altro.`,
    };
  }
  if (slot.status === "FULL") {
    return {
      ok: false,
      error: `L'orario ${time} è già completo. Scegline un altro.`,
    };
  }
  return { ok: true };
}
