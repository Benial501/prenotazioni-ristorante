/**
 * ═══════════════════════════════════════════════════════════════════
 *  TIPI DELLA CONFIGURAZIONE
 *  Non serve modificare questo file per personalizzare un ristorante.
 *  Serve solo a farti avere l'autocompletamento e gli errori in tempo
 *  reale mentre modifichi `restaurant.config.ts` e `menu.config.ts`.
 * ═══════════════════════════════════════════════════════════════════
 */

/** Giorni della settimana: 0 = Domenica, 1 = Lunedì ... 6 = Sabato */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

export type OpeningRange = {
  /** Orario di apertura in formato "HH:MM" */
  from: string;
  /** Orario di chiusura in formato "HH:MM" */
  to: string;
  /** Etichetta facoltativa, solo informativa (es. "Pranzo", "Cena") */
  label?: string;
};

export type DayOpening = {
  weekday: Weekday;
  /** Elenco delle fasce orarie del giorno. Array vuoto = giorno di chiusura. */
  ranges: OpeningRange[];
};

export type PaymentMethodConfig = {
  /** Identificativo tecnico salvato nell'ordine (es. "PICKUP") */
  id: string;
  /** Testo mostrato al cliente */
  label: string;
  /** Riga di dettaglio sotto l'etichetta */
  description?: string;
  enabled: boolean;
};

export type CustomerMessages = {
  /** Titolo grande della homepage */
  heroTitle: string;
  /** Sottotitolo della homepage */
  heroSubtitle: string;
  /** Testo del pulsante principale */
  heroCta: string;
  /** Avviso mostrato in cima al menu (lascia "" per nasconderlo) */
  noticeBanner: string;
  /** Messaggio nella pagina di conferma. {ora} viene sostituito con l'orario. */
  orderConfirmed: string;
  /** Messaggio quando il ristorante è chiuso e non ci sono orari disponibili */
  noSlotsAvailable: string;
  /** Nota sotto il checkout */
  checkoutNote: string;
};

export type PickupSettings = {
  /** Minuti fra un orario di ritiro e il successivo (es. 15) */
  slotIntervalMinutes: number;
  /** Minuti di preparazione: nessun orario prima di adesso + questo valore */
  preparationTimeMinutes: number;
  /** Quanti ordini al massimo per singolo orario. 0 = illimitato. */
  maxOrdersPerSlot: number;
  /** Quanti giorni in avanti si può prenotare (1 = solo oggi, 2 = oggi e domani) */
  maxDaysAhead: number;
};

export type RestaurantConfig = {
  slug: string;
  name: string;
  description: string;
  logoUrl: string | null;
  logoEmoji: string;
  phone: string;
  email: string;
  address: string;
  city: string;
  zipCode: string;
  vatNumber: string;
  primaryColor: string;
  secondaryColor: string;
  currency: string;
  /** Fuso orario IANA usato per calcolare gli orari di ritiro */
  timezone: string;
  /** Ordine minimo in EURO. 0 = nessun minimo. */
  minimumOrder: number;
  /** Costo fisso per ordine in EURO. 0 = nessun costo. */
  serviceFee: number;
  serviceFeeLabel: string;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  paymentMethods: PaymentMethodConfig[];
  openingHours: DayOpening[];
  /** Chiusure straordinarie: ["2026-08-15", "2026-12-25"] */
  closures: { date: string; reason: string }[];
  pickup: PickupSettings;
  messages: CustomerMessages;
  socialLinks: {
    facebook?: string;
    instagram?: string;
    tiktok?: string;
    website?: string;
  };
  /** Numero dell'ultimo ordine: il primo ordine reale sarà questo + 1 */
  startingOrderNumber: number;
};

/* ─────────────────────────────────────────────────────────────────
   MENU
   ───────────────────────────────────────────────────────────────── */

/**
 * Tipo di gruppo di opzioni:
 *  - "VARIANT" → scelta singola obbligatoria (Normale / Familiare)
 *  - "CHOICE"  → scelta generica (singola o multipla)
 *  - "REMOVAL" → ingredienti da togliere (checkbox, di norma gratis)
 *  - "EXTRA"   → aggiunte a pagamento (checkbox)
 */
export type OptionGroupType = "VARIANT" | "CHOICE" | "REMOVAL" | "EXTRA";

export type OptionConfig = {
  name: string;
  /** Sovrapprezzo in EURO. Può essere 0 o negativo (sconto). */
  price?: number;
  /** Preselezionata all'apertura del prodotto */
  isDefault?: boolean;
  available?: boolean;
};

export type OptionGroupConfig = {
  name: string;
  type: OptionGroupType;
  /** Testo di aiuto sotto al titolo del gruppo */
  helpText?: string;
  /** Se true il cliente DEVE scegliere prima di aggiungere al carrello */
  required?: boolean;
  /** Numero minimo di scelte (0 = nessun minimo) */
  minSelect?: number;
  /** Numero massimo di scelte (0 = nessun limite). Per VARIANT vale sempre 1. */
  maxSelect?: number;
  options: OptionConfig[];
};

export type ProductConfig = {
  name: string;
  description?: string;
  /** Prezzo base in EURO, es. 8 oppure 8.5 */
  price: number;
  /** Percorso immagine in /public. Se omesso usa l'immagine della categoria. */
  image?: string;
  /** Etichetta colorata sulla card, es. "Novità" */
  badge?: string;
  allergens?: string;
  available?: boolean;
  minQuantity?: number;
  maxQuantity?: number;
  optionGroups?: OptionGroupConfig[];
};

export type CategoryConfig = {
  name: string;
  /** Emoji mostrata nella navigazione categorie */
  emoji?: string;
  description?: string;
  active?: boolean;
  /** Immagine di default per i prodotti della categoria */
  defaultImage?: string;
  products: ProductConfig[];
};

export type MenuConfig = CategoryConfig[];
