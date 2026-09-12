/**
 * Gestione degli importi.
 *
 * REGOLA: nel database e nei calcoli gli importi sono SEMPRE numeri
 * interi in CENTESIMI (8,00 € => 800). I decimali in virgola mobile
 * producono errori di arrotondamento inaccettabili su uno scontrino.
 */

/** Converte euro (come li scrivi nei file di configurazione) in centesimi. */
export function euroToCents(euro: number): number {
  return Math.round(euro * 100);
}

/** Converte centesimi in euro (numero decimale). */
export function centsToEuro(cents: number): number {
  return cents / 100;
}

/**
 * Formatta un importo in centesimi come stringa in valuta italiana.
 * 850 => "8,50 €"
 */
export function formatPrice(cents: number, currency = "EUR"): string {
  return new Intl.NumberFormat("it-IT", {
    style: "currency",
    currency,
  }).format(cents / 100);
}

/**
 * Formatta una differenza di prezzo con il segno.
 * 150 => "+ 1,50 €"   |   0 => ""   |   -100 => "- 1,00 €"
 */
export function formatPriceDelta(cents: number, currency = "EUR"): string {
  if (cents === 0) return "";
  const sign = cents > 0 ? "+" : "−";
  return `${sign} ${formatPrice(Math.abs(cents), currency)}`;
}
