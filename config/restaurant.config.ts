import type { RestaurantConfig } from "./types";

/**
 * ═══════════════════════════════════════════════════════════════════
 *
 *   ⚙️  CONFIGURAZIONE DEL RISTORANTE
 *
 *   Questo è IL FILE PRINCIPALE da modificare per trasformare la demo
 *   nel sito di un ristorante reale.
 *
 *   Dopo ogni modifica esegui:      npm run db:reset
 *   (ricrea il database dai file di configurazione)
 *
 * ═══════════════════════════════════════════════════════════════════
 */
export const restaurantConfig: RestaurantConfig = {
  // ── MODIFICA QUI L'IDENTITÀ DEL RISTORANTE ─────────────────────
  //     Lo slug finisce nell'URL: /r/casa-napoli
  //     Usa solo minuscole e trattini. Deve coincidere con
  //     NEXT_PUBLIC_RESTAURANT_SLUG nel file .env
  slug: "casa-napoli",
  name: "Casa Napoli",
  description:
    "Pizzeria napoletana e cucina italiana. Impasto a lunga lievitazione, forno a legna, prodotti freschi ogni giorno.",

  // ── MODIFICA QUI IL LOGO ───────────────────────────────────────
  //     Metti il file in /public/images/ e scrivi qui il percorso,
  //     ad esempio "/images/logo.svg".
  //     Se lasci `null` viene usata l'emoji qui sotto.
  logoUrl: "/images/logo.svg",
  logoEmoji: "utensils",

  // ── MODIFICA QUI I CONTATTI ────────────────────────────────────
  phone: "+39 02 1234567",
  email: "ordini@casanapoli.example",
  address: "Via Roma 10",
  city: "Milano",
  zipCode: "20121",
  vatNumber: "IT01234567890",

  // ── MODIFICA QUI I COLORI ──────────────────────────────────────
  //     Bastano due colori HEX. Vengono applicati automaticamente a
  //     pulsanti, badge, link e accenti di tutto il sito cliente.
  primaryColor: "#C8452F", // rosso pomodoro
  secondaryColor: "#1F4B3F", // verde basilico

  // ── IMPOSTAZIONI COMMERCIALI ───────────────────────────────────
  currency: "EUR",
  timezone: "Europe/Rome",
  minimumOrder: 10, // EURO. Metti 0 per nessun ordine minimo.
  serviceFee: 0, // EURO. Costo fisso aggiunto a ogni ordine.
  serviceFeeLabel: "Costo di servizio",
  pickupEnabled: true,
  deliveryEnabled: false, // la consegna a domicilio è predisposta ma non attiva nella BETA

  // ── METODI DI PAGAMENTO ────────────────────────────────────────
  //     Nella BETA non ci sono pagamenti reali collegati.
  //     "Paga al ritiro" è l'unico flusso realmente operativo.
  paymentMethods: [
    {
      id: "PICKUP",
      label: "Paga al ritiro",
      description: "Paghi in cassa quando ritiri l'ordine. Contanti o carta.",
      enabled: true,
    },
    {
      id: "ONLINE_DEMO",
      label: "Pagamento online",
      description: "Disponibile su richiesta — non attivo in questa demo.",
      enabled: false, // metti true solo dopo aver collegato un vero provider
    },
  ],

  // ── MODIFICA QUI GLI ORARI DI APERTURA ─────────────────────────
  //     0 = Domenica, 1 = Lunedì, 2 = Martedì, 3 = Mercoledì,
  //     4 = Giovedì, 5 = Venerdì, 6 = Sabato
  //     `ranges: []` significa GIORNO DI CHIUSURA.
  //     Puoi mettere più fasce nello stesso giorno (pranzo + cena).
  openingHours: [
    { weekday: 1, ranges: [] }, // Lunedì: chiuso
    {
      weekday: 2,
      ranges: [{ from: "18:00", to: "22:30", label: "Cena" }],
    },
    {
      weekday: 3,
      ranges: [{ from: "18:00", to: "22:30", label: "Cena" }],
    },
    {
      weekday: 4,
      ranges: [{ from: "18:00", to: "22:30", label: "Cena" }],
    },
    {
      weekday: 5,
      ranges: [
        { from: "12:00", to: "14:30", label: "Pranzo" },
        { from: "18:00", to: "23:00", label: "Cena" },
      ],
    },
    {
      weekday: 6,
      ranges: [
        { from: "12:00", to: "14:30", label: "Pranzo" },
        { from: "18:00", to: "23:00", label: "Cena" },
      ],
    },
    {
      weekday: 0,
      ranges: [{ from: "18:00", to: "22:30", label: "Cena" }],
    },
  ],

  // ── CHIUSURE STRAORDINARIE (ferie, festività) ──────────────────
  //     Formato data: "AAAA-MM-GG"
  closures: [
    // { date: "2026-12-25", reason: "Natale" },
  ],

  // ── MODIFICA QUI LE REGOLE DEGLI ORARI DI RITIRO ───────────────
  pickup: {
    slotIntervalMinutes: 15, // orari ogni 15 minuti: 18:00, 18:15, 18:30...
    preparationTimeMinutes: 30, // il primo orario disponibile è fra 30 minuti
    maxOrdersPerSlot: 4, // massimo 4 ordini per ogni orario (0 = illimitato)
    maxDaysAhead: 3, // si può prenotare per oggi, domani e dopodomani
  },

  // ── MODIFICA QUI I MESSAGGI MOSTRATI AL CLIENTE ────────────────
  messages: {
    heroTitle: "Ordina online e ritira quando vuoi",
    heroSubtitle:
      "Scegli i tuoi piatti, personalizzali come vuoi e indica l'orario di ritiro. Pensiamo a tutto noi.",
    heroCta: "Ordina da asporto",
    noticeBanner:
      "Ordini da asporto con ritiro in pizzeria. Ti avvisiamo noi se ci sono ritardi.",
    orderConfirmed: "Il tuo ordine sarà pronto per le {ora}.",
    noSlotsAvailable:
      "Al momento non ci sono orari disponibili. Riprova più tardi o chiamaci.",
    checkoutNote:
      "Ti chiameremo solo se ci fosse un problema con l'ordine. Nessun pagamento online richiesto.",
  },

  // ── SOCIAL (lascia vuoto per nasconderli) ──────────────────────
  socialLinks: {
    instagram: "https://instagram.com/",
    facebook: "https://facebook.com/",
  },

  // ── NUMERAZIONE ORDINI ─────────────────────────────────────────
  //     Il primo ordine riceverà il numero successivo a questo.
  //     1041 → il primo ordine della demo sarà #1042.
  startingOrderNumber: 1041,
};

export default restaurantConfig;
