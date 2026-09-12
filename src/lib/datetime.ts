/**
 * Utilità per date e orari.
 *
 * Tutte le date "di calendario" viaggiano come stringhe "AAAA-MM-GG"
 * e tutti gli orari come stringhe "HH:MM". Sono leggibili, ordinabili
 * alfabeticamente e non soffrono dei problemi di fuso orario che
 * affliggono l'oggetto Date di JavaScript.
 */

export const WEEKDAY_NAMES = [
  "Domenica",
  "Lunedì",
  "Martedì",
  "Mercoledì",
  "Giovedì",
  "Venerdì",
  "Sabato",
] as const;

export const WEEKDAY_SHORT = ["Dom", "Lun", "Mar", "Mer", "Gio", "Ven", "Sab"] as const;

export type ZonedNow = {
  /** "2026-08-30" nel fuso orario del ristorante */
  date: string;
  /** "19:24" nel fuso orario del ristorante */
  time: string;
  /** Minuti trascorsi dalla mezzanotte locale (19:24 => 1164) */
  minutes: number;
  /** 0 = domenica ... 6 = sabato */
  weekday: number;
};

/** Data e ora correnti nel fuso orario indicato (es. "Europe/Rome"). */
export function getZonedNow(timeZone: string): ZonedNow {
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  const parts = Object.fromEntries(
    formatter.formatToParts(new Date()).map((p) => [p.type, p.value]),
  );

  const date = `${parts.year}-${parts.month}-${parts.day}`;
  const time = `${parts.hour}:${parts.minute}`;

  return {
    date,
    time,
    minutes: timeToMinutes(time),
    weekday: weekdayOf(date),
  };
}

/** "19:30" => 1170 minuti dalla mezzanotte. */
export function timeToMinutes(time: string): number {
  const [h, m] = time.split(":").map(Number);
  if (Number.isNaN(h) || Number.isNaN(m)) return 0;
  return h * 60 + m;
}

/** 1170 => "19:30". */
export function minutesToTime(minutes: number): string {
  const normalized = Math.max(0, Math.round(minutes));
  const h = Math.floor(normalized / 60) % 24;
  const m = normalized % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

/** Giorno della settimana di una data "AAAA-MM-GG" (0 = domenica). */
export function weekdayOf(date: string): number {
  return new Date(`${date}T00:00:00Z`).getUTCDay();
}

/** Aggiunge giorni a una data "AAAA-MM-GG" restituendo una nuova stringa. */
export function addDays(date: string, days: number): string {
  const d = new Date(`${date}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
}

/** "2026-08-30" => "sabato 30 agosto" */
export function formatDateLong(date: string): string {
  return new Intl.DateTimeFormat("it-IT", {
    timeZone: "UTC",
    weekday: "long",
    day: "numeric",
    month: "long",
  }).format(new Date(`${date}T00:00:00Z`));
}

/** "2026-08-30" => "Sab 30 ago" */
export function formatDateShort(date: string): string {
  const formatted = new Intl.DateTimeFormat("it-IT", {
    timeZone: "UTC",
    weekday: "short",
    day: "numeric",
    month: "short",
  }).format(new Date(`${date}T00:00:00Z`));
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

/**
 * Etichetta amichevole di un giorno rispetto a "oggi":
 * "Oggi", "Domani", altrimenti "Sab 30 ago".
 */
export function friendlyDayLabel(date: string, today: string): string {
  if (date === today) return "Oggi";
  if (date === addDays(today, 1)) return "Domani";
  return formatDateShort(date);
}

/** Data e ora di creazione ordine formattate per l'admin: "30/08 19:24". */
export function formatDateTimeCompact(value: Date, timeZone = "Europe/Rome"): string {
  return new Intl.DateTimeFormat("it-IT", {
    timeZone,
    day: "2-digit",
    month: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).format(value);
}

/** Verifica che una stringa sia una data valida "AAAA-MM-GG". */
export function isValidDateString(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value;
}

/** Verifica che una stringa sia un orario valido "HH:MM". */
export function isValidTimeString(value: string): boolean {
  return /^([01]\d|2[0-3]):([0-5]\d)$/.test(value);
}
