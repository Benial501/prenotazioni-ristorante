import type { MenuConfig, OptionGroupConfig } from "./types";

/**
 * ═══════════════════════════════════════════════════════════════════
 *
 *   🍽️  MENU DEL RISTORANTE
 *
 *   Qui dentro ci sono CATEGORIE e PRODOTTI.
 *   L'ordine in cui li scrivi è l'ordine in cui appaiono sul sito.
 *
 *   Tutti i prezzi sono in EURO (es. 8 oppure 8.5), non in centesimi.
 *
 *   Dopo ogni modifica esegui:      npm run db:reset
 *
 * ═══════════════════════════════════════════════════════════════════
 */

/* ───────────────────────────────────────────────────────────────────
   BLOCCHI RIUTILIZZABILI
   Servono per non riscrivere le stesse opzioni su ogni pizza.
   Se vuoi cambiare il prezzo di un extra per TUTTE le pizze,
   ti basta modificarlo qui una volta sola.
   ─────────────────────────────────────────────────────────────────── */

/** Formato della pizza: scelta singola obbligatoria. */
const formatoPizza: OptionGroupConfig = {
  name: "Formato",
  type: "VARIANT",
  required: true,
  helpText: "Scegli la dimensione",
  options: [
    { name: "Normale", price: 0, isDefault: true },
    { name: "Familiare (32 cm)", price: 6 },
  ],
};

/** Extra a pagamento validi per tutte le pizze. */
const extraPizza: OptionGroupConfig = {
  name: "Aggiungi extra",
  type: "EXTRA",
  helpText: "Facoltativo — puoi selezionarne quanti vuoi",
  maxSelect: 6,
  options: [
    { name: "Mozzarella di bufala", price: 2 },
    { name: "Burrata", price: 3 },
    { name: "Prosciutto crudo", price: 2.5 },
    { name: "Prosciutto cotto", price: 2 },
    { name: "Funghi champignon", price: 1.5 },
    { name: "Salame piccante", price: 2 },
    { name: "Olive taggiasche", price: 1.5 },
    { name: "Acciughe del Cantabrico", price: 2.5 },
    { name: "Rucola", price: 1 },
    { name: "Grana a scaglie", price: 1.5 },
  ],
};

/**
 * Crea il gruppo "Ingredienti da togliere" a partire dall'elenco
 * degli ingredienti di quel piatto. Togliere non costa nulla.
 */
function daTogliere(...ingredienti: string[]): OptionGroupConfig {
  return {
    name: "Ingredienti da togliere",
    type: "REMOVAL",
    helpText: "Seleziona quello che NON vuoi",
    options: ingredienti.map((name) => ({ name, price: 0 })),
  };
}

/** Salse in accompagnamento, usate per fritti e panini. */
const salse: OptionGroupConfig = {
  name: "Salse",
  type: "EXTRA",
  helpText: "Facoltativo",
  maxSelect: 3,
  options: [
    { name: "Maionese", price: 0.5 },
    { name: "Ketchup", price: 0.5 },
    { name: "Salsa BBQ", price: 0.8 },
    { name: "Maionese al tartufo", price: 1.2 },
  ],
};

/* ───────────────────────────────────────────────────────────────────
   MODIFICA QUI CATEGORIE E PRODOTTI
   ─────────────────────────────────────────────────────────────────── */

export const menuConfig: MenuConfig = [
  // ══════════════════════════════════════════════════ PIZZE ══════
  {
    name: "Pizze",
    emoji: "pizza",
    description: "Impasto a lunga lievitazione, cotte nel forno a legna.",
    defaultImage: "/images/products/pizza.svg",
    products: [
      {
        name: "Margherita",
        description: "Pomodoro San Marzano, fiordilatte, basilico fresco, olio EVO",
        price: 8,
        allergens: "Glutine, latte",
        optionGroups: [
          formatoPizza,
          daTogliere("Pomodoro", "Fiordilatte", "Basilico"),
          extraPizza,
        ],
      },
      {
        name: "Marinara",
        description: "Pomodoro San Marzano, aglio, origano, olio EVO",
        price: 6.5,
        badge: "Vegana",
        allergens: "Glutine",
        optionGroups: [
          formatoPizza,
          daTogliere("Aglio", "Origano"),
          extraPizza,
        ],
      },
      {
        name: "Diavola",
        description: "Pomodoro, fiordilatte, salame piccante di Calabria",
        price: 10,
        badge: "Piccante",
        allergens: "Glutine, latte",
        optionGroups: [
          formatoPizza,
          daTogliere("Pomodoro", "Fiordilatte", "Salame piccante"),
          extraPizza,
        ],
      },
      {
        name: "Capricciosa",
        description:
          "Pomodoro, fiordilatte, prosciutto cotto, funghi, carciofi, olive nere",
        price: 11.5,
        allergens: "Glutine, latte",
        optionGroups: [
          formatoPizza,
          daTogliere(
            "Pomodoro",
            "Fiordilatte",
            "Prosciutto cotto",
            "Funghi",
            "Carciofi",
            "Olive nere",
          ),
          extraPizza,
        ],
      },
      {
        name: "Quattro Formaggi",
        description: "Fiordilatte, gorgonzola DOP, provola affumicata, grana",
        price: 11,
        allergens: "Glutine, latte",
        optionGroups: [
          formatoPizza,
          daTogliere("Gorgonzola", "Provola affumicata", "Grana"),
          extraPizza,
        ],
      },
      {
        name: "Ortolana",
        description:
          "Pomodoro, fiordilatte, zucchine, melanzane, peperoni grigliati",
        price: 10.5,
        badge: "Vegetariana",
        allergens: "Glutine, latte",
        optionGroups: [
          formatoPizza,
          daTogliere("Pomodoro", "Fiordilatte", "Zucchine", "Melanzane", "Peperoni"),
          extraPizza,
        ],
      },
      {
        name: "Napoli",
        description: "Pomodoro, fiordilatte, acciughe del Cantabrico, capperi, origano",
        price: 10.5,
        allergens: "Glutine, latte, pesce",
        optionGroups: [
          formatoPizza,
          daTogliere("Acciughe", "Capperi", "Origano"),
          extraPizza,
        ],
      },
      {
        name: "Prosciutto e Funghi",
        description: "Pomodoro, fiordilatte, prosciutto cotto, funghi champignon",
        price: 10.5,
        allergens: "Glutine, latte",
        optionGroups: [
          formatoPizza,
          daTogliere("Pomodoro", "Fiordilatte", "Prosciutto cotto", "Funghi"),
          extraPizza,
        ],
      },
    ],
  },

  // ══════════════════════════════════════════ PIZZE SPECIALI ══════
  {
    name: "Pizze Speciali",
    emoji: "special",
    description: "Le nostre firme, con ingredienti selezionati.",
    defaultImage: "/images/products/pizza-speciale.svg",
    products: [
      {
        name: "Bufalina del Vesuvio",
        description:
          "Pomodorino del piennolo, mozzarella di bufala campana DOP, basilico",
        price: 13,
        badge: "Best seller",
        allergens: "Glutine, latte",
        optionGroups: [
          formatoPizza,
          daTogliere("Pomodorino del piennolo", "Mozzarella di bufala", "Basilico"),
          extraPizza,
        ],
      },
      {
        name: "Tartufo e Porcini",
        description: "Fiordilatte, funghi porcini, crema al tartufo nero, grana",
        price: 15,
        badge: "Novità",
        allergens: "Glutine, latte",
        optionGroups: [
          formatoPizza,
          daTogliere("Funghi porcini", "Crema al tartufo", "Grana"),
          extraPizza,
        ],
      },
      {
        name: "Crudo e Burrata",
        description:
          "Base bianca, fiordilatte, prosciutto crudo 18 mesi, burrata pugliese, rucola",
        price: 15.5,
        allergens: "Glutine, latte",
        optionGroups: [
          formatoPizza,
          daTogliere("Fiordilatte", "Prosciutto crudo", "Burrata", "Rucola"),
          extraPizza,
        ],
      },
      {
        name: "Nduja e Stracciatella",
        description:
          "Pomodoro, fiordilatte, nduja di Spilinga, stracciatella, miele di castagno",
        price: 14,
        badge: "Piccante",
        allergens: "Glutine, latte",
        optionGroups: [
          formatoPizza,
          daTogliere("Nduja", "Stracciatella", "Miele di castagno"),
          extraPizza,
        ],
      },
      {
        name: "Calzone Ripieno",
        description:
          "Ricotta di bufala, fiordilatte, salame napoletano, pepe nero, pomodoro in superficie",
        price: 12.5,
        allergens: "Glutine, latte",
        optionGroups: [
          {
            name: "Formato",
            type: "VARIANT",
            required: true,
            options: [{ name: "Classico", price: 0, isDefault: true }],
          },
          daTogliere("Ricotta", "Salame napoletano", "Pepe nero"),
          extraPizza,
        ],
      },
    ],
  },

  // ═════════════════════════════════════════════════ FRITTI ══════
  {
    name: "Fritti",
    emoji: "fries",
    description: "Fritti napoletani preparati al momento.",
    defaultImage: "/images/products/fritti.svg",
    products: [
      {
        name: "Patatine Fritte",
        description: "Patate fresche a spicchi con buccia, sale marino",
        price: 4,
        optionGroups: [
          {
            name: "Porzione",
            type: "VARIANT",
            required: true,
            options: [
              { name: "Piccola", price: 0, isDefault: true },
              { name: "Grande", price: 2 },
            ],
          },
          salse,
        ],
      },
      {
        name: "Crocchè di Patate",
        description: "Due pezzi, ripieni di provola filante",
        price: 3.5,
        allergens: "Glutine, latte, uova",
        optionGroups: [salse],
      },
      {
        name: "Frittatina di Pasta",
        description: "Bucatini, besciamella, piselli e prosciutto cotto",
        price: 4,
        badge: "Tipico",
        allergens: "Glutine, latte, uova",
      },
      {
        name: "Arancini di Riso",
        description: "Due pezzi al ragù napoletano",
        price: 5,
        allergens: "Glutine, latte",
        optionGroups: [salse],
      },
      {
        name: "Montanare Fritte",
        description: "Tre pizzette fritte con pomodoro, grana e basilico",
        price: 5.5,
        allergens: "Glutine, latte",
      },
    ],
  },

  // ═════════════════════════════════════════════════ PANINI ══════
  {
    name: "Panini",
    emoji: "sandwich",
    description: "Pane fatto in casa, farciture generose.",
    defaultImage: "/images/products/panino.svg",
    products: [
      {
        name: "Panuozzo Classico",
        description: "Pane di pizza, prosciutto cotto, provola, pomodoro, insalata",
        price: 8.5,
        allergens: "Glutine, latte",
        optionGroups: [
          daTogliere("Prosciutto cotto", "Provola", "Pomodoro", "Insalata"),
          {
            name: "Aggiungi extra",
            type: "EXTRA",
            maxSelect: 4,
            options: [
              { name: "Provola in più", price: 1.5 },
              { name: "Melanzane grigliate", price: 1.5 },
              { name: "Rucola", price: 1 },
              { name: "Bacon croccante", price: 2 },
            ],
          },
          salse,
        ],
      },
      {
        name: "Panuozzo Salsiccia e Friarielli",
        description: "Salsiccia di suino, friarielli saltati, provola affumicata",
        price: 10,
        badge: "Tipico",
        allergens: "Glutine, latte",
        optionGroups: [
          daTogliere("Friarielli", "Provola affumicata"),
          salse,
        ],
      },
      {
        name: "Panuozzo Vegetariano",
        description: "Verdure grigliate, stracciatella, pesto di basilico",
        price: 9,
        badge: "Vegetariano",
        allergens: "Glutine, latte, frutta a guscio",
        optionGroups: [daTogliere("Stracciatella", "Pesto di basilico"), salse],
      },
    ],
  },

  // ══════════════════════════════════════════════════ PASTA ══════
  {
    name: "Pasta",
    emoji: "pasta",
    description: "Primi piatti della tradizione, in vaschetta da asporto.",
    defaultImage: "/images/products/pasta.svg",
    products: [
      {
        name: "Paccheri alla Genovese",
        description: "Ragù bianco di cipolla ramata e manzo, cotto 6 ore",
        price: 12,
        allergens: "Glutine, sedano",
        optionGroups: [
          {
            name: "Aggiungi extra",
            type: "EXTRA",
            options: [
              { name: "Grana a scaglie", price: 1.5 },
              { name: "Pepe nero in più", price: 0 },
            ],
          },
        ],
      },
      {
        name: "Spaghetti alle Vongole",
        description: "Vongole veraci, aglio, prezzemolo, olio EVO",
        price: 14,
        allergens: "Glutine, molluschi",
        optionGroups: [daTogliere("Aglio", "Prezzemolo", "Peperoncino")],
      },
      {
        name: "Rigatoni all'Amatriciana",
        description: "Guanciale croccante, pomodoro, pecorino romano DOP",
        price: 11,
        allergens: "Glutine, latte",
        optionGroups: [daTogliere("Pecorino", "Peperoncino")],
      },
      {
        name: "Lasagna Napoletana",
        description: "Ragù, polpettine, ricotta, fiordilatte — porzione singola",
        price: 12.5,
        badge: "Best seller",
        allergens: "Glutine, latte, uova",
      },
    ],
  },

  // ═══════════════════════════════════════════════ INSALATE ══════
  {
    name: "Insalate",
    emoji: "salad",
    description: "Fresche, preparate al momento dell'ordine.",
    defaultImage: "/images/products/insalata.svg",
    products: [
      {
        name: "Insalata Caprese",
        description: "Pomodoro cuore di bue, mozzarella di bufala, basilico, olio EVO",
        price: 9,
        badge: "Vegetariana",
        allergens: "Latte",
        optionGroups: [daTogliere("Basilico", "Origano")],
      },
      {
        name: "Insalata Mediterranea",
        description: "Misticanza, tonno, olive taggiasche, pomodorini, mais",
        price: 9.5,
        allergens: "Pesce",
        optionGroups: [
          daTogliere("Tonno", "Olive", "Mais"),
          {
            name: "Aggiungi extra",
            type: "EXTRA",
            options: [
              { name: "Mozzarella di bufala", price: 2 },
              { name: "Uovo sodo", price: 1 },
            ],
          },
        ],
      },
    ],
  },

  // ═════════════════════════════════════════════════ DOLCI ══════
  {
    name: "Dolci",
    emoji: "dessert",
    description: "Preparati ogni giorno dalla nostra pasticceria.",
    defaultImage: "/images/products/dolce.svg",
    products: [
      {
        name: "Tiramisù della Casa",
        description: "Savoiardi, mascarpone, caffè espresso, cacao amaro",
        price: 5,
        badge: "Best seller",
        allergens: "Glutine, latte, uova",
      },
      {
        name: "Babà al Rum",
        description: "Due pezzi, bagna al rum, panna a parte",
        price: 5,
        allergens: "Glutine, latte, uova",
        optionGroups: [
          {
            name: "Panna",
            type: "CHOICE",
            required: true,
            helpText: "Come lo preferisci?",
            options: [
              { name: "Con panna", price: 0, isDefault: true },
              { name: "Senza panna", price: 0 },
            ],
          },
        ],
      },
      {
        name: "Pastiera Napoletana",
        description: "Grano, ricotta, acqua di fiori d'arancio",
        price: 4.5,
        allergens: "Glutine, latte, uova",
      },
      {
        name: "Cannolo Siciliano",
        description: "Ricotta di pecora, gocce di cioccolato, pistacchio di Bronte",
        price: 4.5,
        allergens: "Glutine, latte, frutta a guscio",
      },
    ],
  },

  // ══════════════════════════════════════════════ BEVANDE ══════
  {
    name: "Bevande",
    emoji: "drinks",
    description: "Bibite, birre artigianali e acqua.",
    defaultImage: "/images/products/bevanda.svg",
    products: [
      {
        name: "Acqua Naturale 0,5 L",
        description: "Bottiglia in vetro",
        price: 1.5,
        maxQuantity: 12,
      },
      {
        name: "Acqua Frizzante 0,5 L",
        description: "Bottiglia in vetro",
        price: 1.5,
        maxQuantity: 12,
      },
      {
        name: "Coca-Cola 0,33 L",
        description: "Lattina",
        price: 3,
        maxQuantity: 12,
        optionGroups: [
          {
            name: "Tipo",
            type: "VARIANT",
            required: true,
            options: [
              { name: "Classica", price: 0, isDefault: true },
              { name: "Zero", price: 0 },
            ],
          },
        ],
      },
      {
        name: "Birra Artigianale 0,33 L",
        description: "Birrificio italiano indipendente",
        price: 5,
        maxQuantity: 12,
        optionGroups: [
          {
            name: "Stile",
            type: "VARIANT",
            required: true,
            helpText: "Scegli la birra",
            options: [
              { name: "Lager chiara", price: 0, isDefault: true },
              { name: "IPA", price: 0.5 },
              { name: "Rossa doppio malto", price: 0.5 },
            ],
          },
        ],
      },
      {
        name: "Limonata Artigianale 0,25 L",
        description: "Limoni della costiera, poco zucchero",
        price: 3.5,
        badge: "Novità",
        maxQuantity: 12,
      },
    ],
  },
];

export default menuConfig;
