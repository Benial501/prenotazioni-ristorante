"use client";

import { useEffect, useRef, type ReactNode } from "react";

/**
 * Finestra modale accessibile, senza librerie esterne.
 *
 *  • si chiude con Esc, con il pulsante e cliccando fuori
 *  • blocca lo scorrimento della pagina sottostante
 *  • sposta il focus dentro la modale e lo riporta al punto di partenza
 *  • su smartphone si apre dal basso a tutta larghezza (bottom sheet)
 */

type Props = {
  open: boolean;
  onClose: () => void;
  /** Titolo letto dagli screen reader */
  ariaLabel: string;
  children: ReactNode;
  /** Contenuto fisso in fondo alla modale (es. pulsante "Aggiungi") */
  footer?: ReactNode;
};

export function Modal({ open, onClose, ariaLabel, children, footer }: Props) {
  const panelRef = useRef<HTMLDivElement>(null);
  const previouslyFocused = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement as HTMLElement | null;

    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Porta il focus dentro la modale
    const focusTarget =
      panelRef.current?.querySelector<HTMLElement>(
        "button, [href], input, select, textarea, [tabindex]:not([tabindex='-1'])",
      ) ?? panelRef.current;
    focusTarget?.focus({ preventScroll: true });

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }
      // Trattiene il focus dentro la modale (Tab e Shift+Tab)
      if (event.key !== "Tab" || !panelRef.current) return;
      const focusables = panelRef.current.querySelectorAll<HTMLElement>(
        "button:not([disabled]), [href], input:not([disabled]), select, textarea, [tabindex]:not([tabindex='-1'])",
      );
      if (focusables.length === 0) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKeyDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = originalOverflow;
      previouslyFocused.current?.focus?.({ preventScroll: true });
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
    >
      <button
        type="button"
        aria-label="Chiudi"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/45"
        tabIndex={-1}
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        className={[
          "relative flex max-h-[92vh] w-full flex-col overflow-hidden bg-surface",
          "rounded-t-3xl sm:max-w-lg sm:rounded-3xl",
          "shadow-[0_2px_4px_rgba(28,25,23,0.06),0_16px_40px_rgba(28,25,23,0.24)]",
        ].join(" ")}
      >
        <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain">
          {children}
        </div>
        {footer && (
          <div className="shrink-0 border-t border-line bg-surface p-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
