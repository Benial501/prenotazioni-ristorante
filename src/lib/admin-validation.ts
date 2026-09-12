import { z } from "zod";
import { isValidTimeString } from "./datetime";

/**
 * Validazione dei dati inviati dall'area ristorante.
 *
 * NOTA SUI PREZZI: nei moduli dell'admin i prezzi si scrivono in EURO
 * (8,50 → 8.5), perché è così che li ha in testa il ristoratore.
 * La conversione in centesimi avviene una sola volta, qui sotto.
 */

/** Converte un prezzo in euro (numero o testo con virgola) in centesimi. */
export const euroField = z
  .union([z.number(), z.string()])
  .transform((value) => {
    const normalized =
      typeof value === "string" ? value.replace(",", ".").trim() : value;
    const parsed = Number(normalized);
    return Number.isFinite(parsed) ? Math.round(parsed * 100) : NaN;
  })
  .refine((cents) => Number.isFinite(cents), "Inserisci un prezzo valido.");

export const categorySchema = z.object({
  name: z.string().trim().min(1, "Il nome della categoria è obbligatorio.").max(60),
  emoji: z.string().trim().max(8).default(""),
  description: z.string().trim().max(200).default(""),
  active: z.boolean().default(true),
});

export const optionSchema = z.object({
  name: z.string().trim().min(1, "Ogni opzione deve avere un nome.").max(80),
  price: euroField.default(0),
  isDefault: z.boolean().default(false),
  available: z.boolean().default(true),
});

export const optionGroupSchema = z.object({
  name: z.string().trim().min(1, "Ogni gruppo di opzioni deve avere un nome.").max(80),
  helpText: z.string().trim().max(160).default(""),
  type: z.enum(["VARIANT", "CHOICE", "REMOVAL", "EXTRA"]),
  required: z.boolean().default(false),
  minSelect: z.number().int().min(0).max(20).default(0),
  maxSelect: z.number().int().min(0).max(20).default(0),
  options: z.array(optionSchema).min(1, "Aggiungi almeno un'opzione al gruppo."),
});

export const productSchema = z.object({
  name: z.string().trim().min(1, "Il nome del prodotto è obbligatorio.").max(120),
  description: z.string().trim().max(400).default(""),
  price: euroField,
  categoryId: z.string().min(1, "Scegli una categoria."),
  imageUrl: z.string().trim().max(300).default(""),
  badge: z.string().trim().max(30).default(""),
  allergens: z.string().trim().max(200).default(""),
  available: z.boolean().default(true),
  minQuantity: z.number().int().min(1).max(50).default(1),
  maxQuantity: z.number().int().min(1).max(99).default(20),
  optionGroups: z.array(optionGroupSchema).default([]),
});

export const openingHoursSchema = z.object({
  days: z.array(
    z.object({
      weekday: z.number().int().min(0).max(6),
      closed: z.boolean(),
      ranges: z.array(
        z.object({
          from: z.string().refine(isValidTimeString, "Orario non valido."),
          to: z.string().refine(isValidTimeString, "Orario non valido."),
          label: z.string().trim().max(40).default(""),
        }),
      ),
    }),
  ),
  pickup: z.object({
    slotIntervalMinutes: z.number().int().min(5).max(120),
    preparationTimeMinutes: z.number().int().min(0).max(600),
    maxOrdersPerSlot: z.number().int().min(0).max(200),
    maxDaysAhead: z.number().int().min(1).max(30),
  }),
});

export const settingsSchema = z.object({
  name: z.string().trim().min(1, "Il nome del ristorante è obbligatorio.").max(80),
  description: z.string().trim().max(400).default(""),
  phone: z.string().trim().max(30).default(""),
  email: z.union([z.literal(""), z.string().trim().email("Email non valida.")]).default(""),
  address: z.string().trim().max(120).default(""),
  city: z.string().trim().max(60).default(""),
  zipCode: z.string().trim().max(10).default(""),
  vatNumber: z.string().trim().max(30).default(""),
  logoUrl: z.string().trim().max(300).default(""),
  logoEmoji: z.string().trim().max(8).default("🍽️"),
  primaryColor: z
    .string()
    .trim()
    .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Usa un colore in formato #RRGGBB."),
  secondaryColor: z
    .string()
    .trim()
    .regex(/^#([0-9a-fA-F]{3}|[0-9a-fA-F]{6})$/, "Usa un colore in formato #RRGGBB."),
  minimumOrder: euroField.default(0),
  serviceFee: euroField.default(0),
  serviceFeeLabel: z.string().trim().max(40).default("Costo di servizio"),
  paymentMethods: z.array(
    z.object({
      id: z.string().trim().min(1).max(30),
      label: z.string().trim().min(1).max(60),
      description: z.string().trim().max(160).default(""),
      enabled: z.boolean(),
    }),
  ),
  messages: z.object({
    heroTitle: z.string().trim().max(120),
    heroSubtitle: z.string().trim().max(300),
    heroCta: z.string().trim().max(40),
    noticeBanner: z.string().trim().max(200).default(""),
    orderConfirmed: z.string().trim().max(200),
    noSlotsAvailable: z.string().trim().max(200),
    checkoutNote: z.string().trim().max(300).default(""),
  }),
});

export type ProductInput = z.infer<typeof productSchema>;
export type SettingsInput = z.infer<typeof settingsSchema>;
export type OpeningHoursInput = z.infer<typeof openingHoursSchema>;
