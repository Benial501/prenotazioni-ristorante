"use client";

import { useEffect } from "react";
import { Printer } from "lucide-react";

/**
 * Apre da sola la finestra di stampa quando la pagina viene aperta con
 * ?auto=1 (è quello che fa il pulsante "Stampa comanda").
 * Se il browser blocca la stampa automatica resta comunque il pulsante.
 */
export function PrintTrigger({ auto }: { auto: boolean }) {
  useEffect(() => {
    if (!auto) return;
    // Un attimo di attesa: diamo tempo al foglio di stile di applicarsi.
    const timer = window.setTimeout(() => window.print(), 350);
    return () => window.clearTimeout(timer);
  }, [auto]);

  return null;
}

export function PrintButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex h-12 items-center gap-2 rounded-xl bg-brand px-6 font-semibold text-brand-contrast transition-colors hover:bg-brand-dark"
    >
      <Printer size={18} aria-hidden="true" /> Stampa comanda
    </button>
  );
}
