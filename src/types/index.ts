/**
 * Tipi condivisi fra server e browser.
 * Sono "viste" serializzabili dei dati del database: contengono solo
 * quello che serve all'interfaccia, niente campi interni inutili.
 */

export type OptionGroupType = "VARIANT" | "CHOICE" | "REMOVAL" | "EXTRA";

export type OrderStatus =
  | "NUOVO"
  | "IN_PREPARAZIONE"
  | "PRONTO"
  | "RITIRATO"
  | "ANNULLATO";

export type MenuOption = {
  id: string;
  name: string;
  /** Sovrapprezzo in centesimi */
  priceDelta: number;
  available: boolean;
  isDefault: boolean;
};

export type MenuOptionGroup = {
  id: string;
  name: string;
  helpText: string;
  type: OptionGroupType;
  required: boolean;
  minSelect: number;
  /** 0 = nessun limite */
  maxSelect: number;
  options: MenuOption[];
};

export type MenuProduct = {
  id: string;
  name: string;
  slug: string;
  description: string;
  /** Prezzo base in centesimi */
  basePrice: number;
  imageUrl: string;
  badge: string;
  allergens: string;
  available: boolean;
  minQuantity: number;
  maxQuantity: number;
  categoryId: string;
  categoryName: string;
  optionGroups: MenuOptionGroup[];
};

export type MenuCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  emoji: string;
  active: boolean;
  products: MenuProduct[];
};

export type PaymentMethod = {
  id: string;
  label: string;
  description?: string;
  enabled: boolean;
};

export type ClientAccountView = {
  role: "CUSTOMER" | "RESTAURANT";
  firstName: string;
};

export type CustomerMessages = {
  heroTitle: string;
  heroSubtitle: string;
  heroCta: string;
  noticeBanner: string;
  orderConfirmed: string;
  noSlotsAvailable: string;
  checkoutNote: string;
};

export type OpeningHourView = {
  weekday: number;
  opensAt: string;
  closesAt: string;
  label: string;
  isClosed: boolean;
};

/** Vista pubblica del ristorante, sicura da inviare al browser. */
export type RestaurantView = {
  id: string;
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
  minimumOrder: number;
  serviceFee: number;
  serviceFeeLabel: string;
  pickupEnabled: boolean;
  deliveryEnabled: boolean;
  paymentMethods: PaymentMethod[];
  messages: CustomerMessages;
  socialLinks: Record<string, string | undefined>;
  slotIntervalMinutes: number;
  preparationTimeMinutes: number;
  maxOrdersPerSlot: number;
  maxDaysAhead: number;
  openingHours: OpeningHourView[];
};

/* ── CARRELLO (lato browser) ─────────────────────────────────────── */

/** Opzione scelta dal cliente, salvata nel carrello per poterla mostrare. */
export type CartOptionSnapshot = {
  id: string;
  name: string;
  type: OptionGroupType;
  groupName: string;
  /** Prezzo in centesimi, indicativo: il totale reale lo calcola il server */
  price: number;
};

export type CartLine = {
  /** Identificativo della riga di carrello (non del prodotto) */
  lineId: string;
  productId: string;
  productName: string;
  categoryName: string;
  imageUrl: string;
  basePrice: number;
  quantity: number;
  notes: string;
  options: CartOptionSnapshot[];
  /** Prezzo di un singolo pezzo con le opzioni incluse */
  unitPrice: number;
  minQuantity: number;
  maxQuantity: number;
};

/* ── ORDINE (vista per conferma cliente e admin) ─────────────────── */

export type OrderItemOptionView = {
  id: string;
  name: string;
  type: OptionGroupType;
  groupName: string;
  price: number;
};

export type OrderItemView = {
  id: string;
  productName: string;
  categoryName: string;
  quantity: number;
  basePrice: number;
  unitPrice: number;
  lineTotal: number;
  notes: string;
  options: OrderItemOptionView[];
};

export type OrderView = {
  id: string;
  orderNumber: number;
  status: OrderStatus;
  pickupDate: string;
  pickupTime: string;
  subtotal: number;
  serviceFee: number;
  total: number;
  paymentMethod: string;
  paymentMethodLabel: string;
  notes: string;
  createdAt: string;
  printedAt: string | null;
  customer: {
    firstName: string;
    lastName: string;
    phone: string;
    email: string;
  };
  items: OrderItemView[];
};
