"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import type { CartLine } from "@/types";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  CARRELLO
 *
 *  Vive nel browser e viene salvato in localStorage, così il cliente
 *  non perde l'ordine se ricarica la pagina o torna indietro.
 *
 *  ⚠️  I prezzi qui dentro servono SOLO a mostrare i totali durante la
 *  navigazione. Al momento della conferma il server ricalcola tutto
 *  da capo leggendo i prezzi dal database (vedi src/lib/pricing.ts).
 *
 *  La chiave di salvataggio include lo slug del ristorante: quando il
 *  prodotto diventerà multi-ristorante, ogni sito avrà il suo carrello.
 * ═══════════════════════════════════════════════════════════════════
 */

type CartContextValue = {
  lines: CartLine[];
  /** Numero totale di pezzi (non di righe) */
  itemCount: number;
  /** Somma delle righe, in centesimi */
  subtotal: number;
  ready: boolean;
  addLine: (line: Omit<CartLine, "lineId">) => void;
  updateLine: (lineId: string, line: Omit<CartLine, "lineId">) => void;
  setQuantity: (lineId: string, quantity: number) => void;
  removeLine: (lineId: string) => void;
  clear: () => void;
};

const CartContext = createContext<CartContextValue | null>(null);

const storageKey = (slug: string) => `carrello:${slug}`;

/** Due righe sono "uguali" se hanno stesso prodotto, opzioni e note. */
function signature(line: Omit<CartLine, "lineId">): string {
  const options = line.options
    .map((o) => o.id)
    .sort()
    .join(",");
  return `${line.productId}|${options}|${line.notes.trim().toLowerCase()}`;
}

function createLineId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `l_${Date.now()}_${Math.random().toString(36).slice(2, 9)}`;
}

export function CartProvider({
  restaurantSlug,
  children,
}: {
  restaurantSlug: string;
  children: ReactNode;
}) {
  const [lines, setLines] = useState<CartLine[]>([]);
  const [ready, setReady] = useState(false);

  // Ripristina il carrello salvato
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey(restaurantSlug));
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setLines(parsed as CartLine[]);
      }
    } catch {
      // localStorage non disponibile (navigazione privata): si prosegue
      // con un carrello vuoto, senza rompere la pagina.
    }
    setReady(true);
  }, [restaurantSlug]);

  // Salva a ogni modifica
  useEffect(() => {
    if (!ready) return;
    try {
      window.localStorage.setItem(
        storageKey(restaurantSlug),
        JSON.stringify(lines),
      );
    } catch {
      /* spazio esaurito o storage bloccato: ignoriamo */
    }
  }, [lines, ready, restaurantSlug]);

  const addLine = useCallback((line: Omit<CartLine, "lineId">) => {
    setLines((current) => {
      const sig = signature(line);
      const existingIndex = current.findIndex((l) => signature(l) === sig);

      if (existingIndex >= 0) {
        // Stesso prodotto con le stesse personalizzazioni: sommiamo
        const next = [...current];
        const existing = next[existingIndex];
        const quantity = Math.min(
          existing.quantity + line.quantity,
          existing.maxQuantity || 99,
        );
        next[existingIndex] = { ...existing, quantity };
        return next;
      }

      return [...current, { ...line, lineId: createLineId() }];
    });
  }, []);

  const updateLine = useCallback(
    (lineId: string, line: Omit<CartLine, "lineId">) => {
      setLines((current) =>
        current.map((l) => (l.lineId === lineId ? { ...line, lineId } : l)),
      );
    },
    [],
  );

  const setQuantity = useCallback((lineId: string, quantity: number) => {
    setLines((current) =>
      quantity <= 0
        ? current.filter((l) => l.lineId !== lineId)
        : current.map((l) =>
            l.lineId === lineId
              ? { ...l, quantity: Math.min(quantity, l.maxQuantity || 99) }
              : l,
          ),
    );
  }, []);

  const removeLine = useCallback((lineId: string) => {
    setLines((current) => current.filter((l) => l.lineId !== lineId));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const value = useMemo<CartContextValue>(() => {
    const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0);
    const subtotal = lines.reduce((sum, l) => sum + l.unitPrice * l.quantity, 0);
    return {
      lines,
      itemCount,
      subtotal,
      ready,
      addLine,
      updateLine,
      setQuantity,
      removeLine,
      clear,
    };
  }, [lines, ready, addLine, updateLine, setQuantity, removeLine, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error("useCart deve essere usato dentro <CartProvider>.");
  }
  return context;
}

/** Trasforma le righe del carrello nel formato accettato dall'API ordini. */
export function cartLinesToPayload(lines: CartLine[]) {
  return lines.map((line) => ({
    productId: line.productId,
    quantity: line.quantity,
    optionIds: line.options.map((o) => o.id),
    notes: line.notes,
  }));
}
