"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { CircleHelp, X } from "lucide-react";

const steps = [
  { path: "/admin", target: "riepilogo", title: "Partiamo da qui", text: "Questa è la tua giornata: ordini, incasso previsto e piatti presenti nel menu." },
  { path: "/admin", target: "scorciatoie", title: "Scegli cosa fare", text: "Questi collegamenti ti portano subito alle attività più comuni. Prova a riconoscere quella che ti serve." },
  { path: "/admin/ordini", target: "ordini", title: "Quando arriva un ordine", text: "Lo trovi qui. Controlla l’orario di ritiro e i piatti, poi premi “Conferma ricevuto”. La pagina cerca nuovi ordini da sola." },
  { path: "/admin/ordini", target: "ordini", title: "La comanda per la cucina", text: "Apri i dettagli dell’ordine per leggere note e modifiche ai piatti. “Stampa comanda” apre la stampa: dovrai confermarla tu." },
  { path: "/admin/menu", target: "menu", title: "Il menu che vedono i clienti", text: "Qui trovi categorie e prodotti. Puoi cambiare un prezzo, aggiungere un piatto o nascondere temporaneamente quello finito." },
  { path: "/admin/orari", target: "apertura", title: "Quando sei aperto", text: "Per ogni giorno scegli se il locale è aperto e in quali fasce. Puoi indicare pranzo e cena separatamente." },
  { path: "/admin/orari", target: "ritiri", title: "Quando il cliente può ritirare", text: "Qui decidi ogni quanti minuti offrire un ritiro, quanto tempo serve per preparare e quanti ordini accettare nello stesso orario." },
  { path: "/admin/impostazioni", target: "impostazioni", title: "Il tuo sito pubblico", text: "Qui cambi contatti, colori, pagamenti e messaggi. Dopo il salvataggio le modifiche appaiono sul sito dei clienti." },
] as const;

const storageKey = "guida-area-ristorante";

const practice: Partial<Record<number, { before: string; after: string; result: string }>> = {
  2: { before: "Prova: conferma un ordine", after: "Ordine di prova confermato ✓", result: "Ora la cucina sa che hai ricevuto l’ordine." },
  3: { before: "Prova: apri la comanda", after: "Comanda di prova aperta ✓", result: "Sulla comanda trovi piatti, modifiche e orario. La stampa vera richiede la tua conferma." },
  4: { before: "Prova: metti in pausa un piatto", after: "Piatto di prova in pausa ✓", result: "Il cliente non può più ordinarlo finché non lo rendi di nuovo disponibile." },
  6: { before: "Prova: limita gli ordini per orario", after: "Limite di prova impostato ✓", result: "Quando un orario è pieno, il cliente ne sceglie un altro." },
};

export function AdminGuide() {
  const pathname = usePathname();
  const router = useRouter();
  const [step, setStep] = useState<number | null>(null);
  const [rect, setRect] = useState<DOMRect | null>(null);
  const [tried, setTried] = useState<number[]>([]);

  useEffect(() => {
    const saved = window.sessionStorage.getItem(storageKey);
    if (saved !== null) {
      const value = Number(saved);
      if (Number.isInteger(value) && value >= 0 && value < steps.length) setStep(value);
    }
  }, []);

  useEffect(() => {
    if (step === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") goTo(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [step]);

  useEffect(() => {
    if (step === null) {
      setRect(null);
      return;
    }
    const current = steps[step];
    if (pathname !== current.path) {
      router.push(current.path);
      return;
    }
    const timer = window.setTimeout(() => {
      const element = document.querySelector<HTMLElement>(`[data-guide="${current.target}"]`);
      element?.scrollIntoView({ behavior: "instant", block: "center" });
      setRect(element?.getBoundingClientRect() ?? null);
    }, 120);
    return () => window.clearTimeout(timer);
  }, [pathname, router, step]);

  function goTo(next: number | null) {
    if (next === null) window.sessionStorage.removeItem(storageKey);
    else window.sessionStorage.setItem(storageKey, String(next));
    setRect(null);
    setStep(next);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => goTo(step ?? 0)}
        className="inline-flex h-10 shrink-0 items-center gap-1.5 rounded-xl border border-line bg-surface px-3 text-sm font-semibold text-brand hover:bg-brand-softer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand"
        aria-label="Apri la guida all’area ristorante"
      >
        <CircleHelp size={19} aria-hidden="true" />
        <span className="hidden sm:inline">Come si usa?</span>
        <span className="sm:hidden">Aiuto</span>
      </button>
      {step !== null && (
        <div className="fixed inset-0 z-50 no-print" role="dialog" aria-modal="true" aria-labelledby="guide-title">
          {rect ? (
            <>
              <div className="absolute inset-x-0 top-0 bg-black/50" style={{ height: Math.max(0, rect.top - 6) }} />
              <div className="absolute left-0 bg-black/50" style={{ top: Math.max(0, rect.top - 6), height: rect.height + 12, width: Math.max(0, rect.left - 6) }} />
              <div className="absolute right-0 bg-black/50" style={{ top: Math.max(0, rect.top - 6), height: rect.height + 12, left: Math.min(window.innerWidth, rect.right + 6) }} />
              <div className="absolute inset-x-0 bottom-0 bg-black/50" style={{ top: Math.min(window.innerHeight, rect.bottom + 6) }} />
              <div className="pointer-events-none absolute rounded-xl ring-4 ring-white" style={{ top: rect.top - 6, left: rect.left - 6, width: rect.width + 12, height: rect.height + 12 }} />
            </>
          ) : <div className="absolute inset-0 bg-black/50" />}
          <div className="absolute inset-x-3 bottom-3 mx-auto max-w-md rounded-2xl bg-surface p-5 shadow-2xl sm:bottom-6 sm:p-6">
            <div className="flex items-start justify-between gap-3">
              <p className="text-sm font-semibold text-brand">Passaggio {step + 1} di {steps.length}</p>
              <button type="button" autoFocus onClick={() => goTo(null)} className="-mr-1 -mt-1 rounded-lg p-1 text-muted" aria-label="Chiudi la guida"><X size={20} /></button>
            </div>
            <h2 id="guide-title" className="mt-2 font-display text-2xl font-semibold">{steps[step].title}</h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">{steps[step].text}</p>
            {practice[step] && (
              <div className="mt-4 rounded-xl border border-line bg-canvas p-3">
                <p className="text-xs font-semibold text-muted">Esercizio senza modificare i tuoi dati</p>
                <button type="button" onClick={() => setTried((current) => current.includes(step) ? current : [...current, step])} className="mt-2 w-full rounded-lg border border-brand bg-surface px-3 py-2.5 text-sm font-semibold text-brand">
                  {tried.includes(step) ? practice[step].after : practice[step].before}
                </button>
                {tried.includes(step) && <p className="mt-2 text-xs text-muted" role="status">{practice[step].result}</p>}
              </div>
            )}
            <p className="mt-3 text-xs text-faint">Durante la guida i pulsanti della pagina sono protetti. Chiudila quando vuoi provare davvero.</p>
            <div className="mt-5 flex items-center justify-between gap-3">
              <button type="button" onClick={() => goTo(step === 0 ? null : step - 1)} className="rounded-xl px-3 py-2 text-sm font-semibold text-muted">{step === 0 ? "Esci" : "Indietro"}</button>
              <button type="button" onClick={() => goTo(step === steps.length - 1 ? null : step + 1)} className="rounded-xl bg-brand px-5 py-2.5 text-sm font-semibold text-brand-contrast">{step === steps.length - 1 ? "Ho capito" : "Avanti"}</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
