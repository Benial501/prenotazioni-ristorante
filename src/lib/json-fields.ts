/**
 * SQLite non ha un tipo JSON nativo, quindi alcuni campi del ristorante
 * sono salvati come stringa. Questi helper li leggono senza mai lanciare
 * eccezioni: se il contenuto è corrotto tornano il valore di riserva.
 */

export function parseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    const parsed = JSON.parse(raw);
    return (parsed ?? fallback) as T;
  } catch {
    return fallback;
  }
}

export function stringifyJson(value: unknown): string {
  return JSON.stringify(value ?? null);
}
