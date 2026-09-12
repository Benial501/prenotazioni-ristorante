import { z } from "zod";

const phoneRegex = /^[+]?[\d\s.\-()]{6,20}$/;
const email = z.string().trim().email("Inserisci un indirizzo email valido.").transform((v) => v.toLowerCase());
const firstName = z.string().trim().min(2, "Inserisci il tuo nome.").max(60, "Il nome è troppo lungo.");
const lastName = z.string().trim().min(2, "Inserisci il tuo cognome.").max(60, "Il cognome è troppo lungo.");
const phone = z.string().trim().regex(phoneRegex, "Inserisci un numero di telefono valido.");

export const registerSchema = z.object({
  email,
  password: z.string().min(8, "La password deve contenere almeno 8 caratteri.").max(128),
  firstName,
  lastName,
  phone,
}).strip();

export const loginSchema = z.object({
  email,
  password: z.string().min(1, "Inserisci la password."),
  next: z.string().optional(),
}).strip();

export const profileSchema = z.object({ email, firstName, lastName, phone }).strip();

export function safeNextPath(value: string | undefined, fallback: string) {
  return value?.startsWith("/") && !value.startsWith("//") ? value : fallback;
}

export function customerNextPath(value: string | undefined, fallback = "/demo") {
  const nextPath = safeNextPath(value, fallback);
  return nextPath.startsWith("/admin") ? "/profilo" : nextPath;
}
