import type { OrderStatus } from "@/types";

/**
 * Stati di un ordine e come mostrarli.
 * File senza dipendenze dal database, così può essere usato sia sul
 * server sia nel browser.
 */

export const ORDER_STATUSES: OrderStatus[] = [
  "NUOVO",
  "IN_PREPARAZIONE",
  "PRONTO",
  "RITIRATO",
  "ANNULLATO",
];

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  NUOVO: "Nuovo",
  IN_PREPARAZIONE: "Confermato",
  PRONTO: "Pronto",
  RITIRATO: "Ritirato",
  ANNULLATO: "Annullato",
};

/** Colori (testo, sfondo, bordo) di ogni stato. */
export const ORDER_STATUS_STYLES: Record<OrderStatus, string> = {
  NUOVO: "bg-[#eff4ff] text-[#1d4ed8] border-[#c7d7fe]",
  IN_PREPARAZIONE: "bg-[#fff7ed] text-[#b45309] border-[#fcd9a8]",
  PRONTO: "bg-[#f0fdf4] text-[#15803d] border-[#bbf7d0]",
  RITIRATO: "bg-[#f5f5f4] text-[#57534e] border-[#e7e5e4]",
  ANNULLATO: "bg-[#fef2f2] text-[#b91c1c] border-[#fecaca]",
};

/** Ordini ancora da gestire in cucina. */
export const ACTIVE_STATUSES: OrderStatus[] = [
  "NUOVO",
  "IN_PREPARAZIONE",
  "PRONTO",
];

/**
 * Azione principale suggerita per lo stato corrente.
 * È il pulsante grande che il ristoratore preme più spesso.
 */
export function nextAction(
  status: OrderStatus,
): { label: string; next: OrderStatus } | null {
  switch (status) {
    case "NUOVO":
      return { label: "Conferma ordine ricevuto", next: "IN_PREPARAZIONE" };
    default:
      return null;
  }
}
