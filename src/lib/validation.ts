import { z } from "zod";
import { isValidDateString, isValidTimeString } from "./datetime";

/**
 * Schemi di validazione (zod).
 * Tutti i messaggi sono in italiano perché finiscono direttamente
 * sotto i campi del modulo che il cliente sta compilando.
 */

/** Almeno 6 cifre, accetta prefisso internazionale, spazi, punti e trattini. */
const phoneRegex = /^[+]?[\d\s.\-()]{6,20}$/;

export const cartItemInputSchema = z.object({
  productId: z.string().min(1, "Prodotto non valido."),
  quantity: z
    .number()
    .int("La quantità deve essere un numero intero.")
    .min(1, "La quantità minima è 1.")
    .max(99, "La quantità massima è 99."),
  optionIds: z.array(z.string().min(1)).default([]),
  notes: z.string().max(300, "Le note sono troppo lunghe.").default(""),
});

export const customerInputSchema = z.object({
  firstName: z
    .string()
    .trim()
    .min(2, "Inserisci il tuo nome.")
    .max(60, "Il nome è troppo lungo."),
  lastName: z
    .string()
    .trim()
    .min(2, "Inserisci il tuo cognome.")
    .max(60, "Il cognome è troppo lungo."),
  phone: z
    .string()
    .trim()
    .min(6, "Inserisci un numero di telefono valido.")
    .max(20, "Il numero di telefono è troppo lungo.")
    .regex(phoneRegex, "Il numero di telefono non sembra valido."),
  email: z
    .union([z.literal(""), z.string().trim().email("L'indirizzo email non è valido.")])
    .default(""),
});

export const createOrderSchema = z.object({
  items: z
    .array(cartItemInputSchema)
    .min(1, "Il carrello è vuoto: aggiungi almeno un prodotto."),
  pickupDate: z
    .string()
    .refine(isValidDateString, "Seleziona un giorno di ritiro valido."),
  pickupTime: z
    .string()
    .refine(isValidTimeString, "Seleziona un orario di ritiro valido."),
  customer: customerInputSchema,
  notes: z.string().max(500, "Le note sono troppo lunghe.").default(""),
  paymentMethod: z.string().min(1, "Seleziona un metodo di pagamento."),
});

export type CreateOrderInput = z.infer<typeof createOrderSchema>;
export type CartItemInput = z.infer<typeof cartItemInputSchema>;

/**
 * Trasforma gli errori di zod in una mappa campo → messaggio,
 * pronta da mostrare accanto agli input del modulo.
 */
export function zodErrorsToMap(error: z.ZodError): Record<string, string> {
  const map: Record<string, string> = {};
  for (const issue of error.issues) {
    const key = issue.path.join(".") || "form";
    if (!map[key]) map[key] = issue.message;
  }
  return map;
}

/** Primo messaggio d'errore leggibile, utile per i toast. */
export function firstZodMessage(error: z.ZodError): string {
  return error.issues[0]?.message ?? "Dati non validi.";
}
