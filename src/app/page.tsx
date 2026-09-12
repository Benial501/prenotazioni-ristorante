import Link from "next/link";
import React from "react";
import type { Metadata } from "next";
import { DEFAULT_RESTAURANT_SLUG } from "@/lib/restaurant";

export const metadata: Metadata = {
  title: "Il tuo ristorante. Il tuo ordine online.",
  description:
    "Ricevi ordini da asporto direttamente dai tuoi clienti, senza commissioni per ordine e senza complicazioni.",
};

/**
 * ═══════════════════════════════════════════════════════════════════
 *  LANDING COMMERCIALE
 *
 *  Questa pagina NON è il sito di un ristorante: è la presentazione del
 *  prodotto che vendi ai ristoratori. Ha un aspetto volutamente diverso
 *  (fondo scuro, tono da software) per non essere confusa con la demo.
 *
 *  MODIFICA QUI i tuoi contatti commerciali: cerca `CONTATTO`.
 * ═══════════════════════════════════════════════════════════════════
 */

// ── CONTATTO commerciale ───────────────────────────────────────────
const CONTACT_EMAIL = "christian.sanmauro14@gmail.com";
const CONTACT_PHONE = "+39 392 311 2440";
const BRAND_NAME = "Asporto";

const FEATURES = [
  {
    title: "Ordini online",
    text: "I clienti ordinano dal telefono in meno di due minuti. Niente app da scaricare, niente registrazione obbligatoria.",
    icon: "📱",
  },
  {
    title: "Ritiro programmato",
    text: "Il cliente sceglie giorno e orario. Tu decidi ogni quanto proporre gli orari e quanti ordini accettare per fascia.",
    icon: "🕐",
  },
  {
    title: "Comande stampabili",
    text: "Ogni ordine diventa una comanda già formattata per la stampante termica da 80 mm della cucina.",
    icon: "🖨️",
  },
  {
    title: "Menu personalizzabile",
    text: "Categorie, piatti, varianti, ingredienti da togliere ed extra a pagamento. Cambi prezzi e disponibilità in un istante.",
    icon: "🍽️",
  },
  {
    title: "Nessuna commissione per ordine",
    text: "Il sito è tuo. Non paghi una percentuale su ogni pizza che vendi.",
    icon: "💶",
  },
  {
    title: "I tuoi clienti restano tuoi",
    text: "Nome, telefono e storico degli ordini restano nel tuo gestionale, non in quello di una piattaforma.",
    icon: "🤝",
  },
];

const STEPS = [
  {
    title: "Ci racconti il tuo locale",
    text: "Nome, logo, colori, orari e menu. Ci pensiamo noi a metterli online.",
  },
  {
    title: "Pubblichiamo il tuo sito",
    text: "In pochi giorni hai un indirizzo tuo dove i clienti ordinano da asporto.",
  },
  {
    title: "Ricevi gli ordini",
    text: "Li vedi arrivare su tablet o computer, stampi la comanda e prepari.",
  },
];

export default function LandingPage() {
  const demo = `/r/${DEFAULT_RESTAURANT_SLUG}`;

  return (
    <div className="min-h-dvh bg-[#12100E] text-[#F5F1EA]">
      {/* ── Intestazione ─────────────────────────────────────────── */}
      <header className="border-b border-white/10">
        <div className="app-container flex h-18 items-center justify-between py-4">
          <span className="flex items-center gap-2.5 font-display text-xl font-semibold">
            <span
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#E4572E] text-lg"
            >
              ▲
            </span>
            {BRAND_NAME}
          </span>
          <nav className="flex items-center gap-2">
            <Link
              href={demo}
              className="rounded-xl px-4 py-2.5 text-sm font-semibold text-white/80 hover:bg-white/10 hover:text-white"
            >
              Vedi la demo
            </Link>
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=Richiesta%20demo`}
              className="rounded-xl bg-[#E4572E] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#c9451f]"
            >
              Richiedi una demo
            </a>
          </nav>
        </div>
      </header>

      {/* ── Hero ─────────────────────────────────────────────────── */}
      <section className="app-container py-16 sm:py-24">
        <div className="max-w-3xl">
          <p className="mb-5 inline-block rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm font-medium text-white/75">
            Per pizzerie, trattorie e ristoranti italiani
          </p>
          <h1 className="text-4xl leading-[1.05] sm:text-6xl lg:text-7xl">
            Il tuo ristorante.
            <br />
            <span className="text-[#E4572E]">Il tuo</span> ordine online.
          </h1>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-white/70 sm:text-xl">
            Ricevi ordini da asporto direttamente dai tuoi clienti, senza
            complicazioni. Nessuna commissione per ordine, nessuna piattaforma
            che si mette in mezzo.
          </p>

          <div className="mt-9 flex flex-col gap-3 sm:flex-row">
            <a
              href={`mailto:${CONTACT_EMAIL}?subject=Richiesta%20demo`}
              className="inline-flex h-14 items-center justify-center rounded-xl bg-[#E4572E] px-8 text-base font-semibold text-white transition-colors hover:bg-[#c9451f]"
            >
              Richiedi una demo
            </a>
            <Link
              href={demo}
              className="inline-flex h-14 items-center justify-center rounded-xl border border-white/20 px-8 text-base font-semibold transition-colors hover:bg-white/10"
            >
              Prova il sito dimostrativo →
            </Link>
          </div>

          <p className="mt-5 text-sm text-white/50">
            La demo è un ristorante di fantasia. Puoi fare un ordine vero e
            vedere come arriva in cucina.
          </p>
        </div>
      </section>

      {/* ── Come funziona ────────────────────────────────────────── */}
      <section className="border-y border-white/10 bg-white/[0.03]">
        <div className="app-container py-16">
          <h2 className="text-3xl sm:text-4xl">Come funziona</h2>
          <ol className="mt-10 grid gap-8 sm:grid-cols-3">
            {STEPS.map((step, index) => (
              <li key={step.title}>
                <span
                  aria-hidden="true"
                  className="font-display text-5xl font-semibold text-[#E4572E]"
                >
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-3 font-display text-xl">{step.title}</h3>
                <p className="mt-2 leading-relaxed text-white/65">{step.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── Funzionalità ─────────────────────────────────────────── */}
      <section className="app-container py-16 sm:py-24">
        <h2 className="text-3xl sm:text-4xl">Tutto quello che ti serve</h2>
        <p className="mt-3 max-w-2xl text-lg text-white/65">
          Nient&apos;altro. Niente funzioni che non userai mai.
        </p>

        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
            >
              <span aria-hidden="true" className="text-3xl">
                {feature.icon}
              </span>
              <h3 className="mt-4 font-display text-xl">{feature.title}</h3>
              <p className="mt-2 leading-relaxed text-white/65">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* ── Perché usarlo ────────────────────────────────────────── */}
      <section className="border-y border-white/10 bg-white/[0.03]">
        <div className="app-container grid gap-10 py-16 lg:grid-cols-2">
          <div>
            <h2 className="text-3xl sm:text-4xl">Perché usarlo</h2>
            <p className="mt-4 text-lg leading-relaxed text-white/70">
              Il telefono squilla mentre stai infornando. Scrivi l&apos;ordine su
              un foglietto, sbagli un indirizzo, il cliente arriva prima che sia
              pronto. Succede tutte le sere.
            </p>
            <p className="mt-4 text-lg leading-relaxed text-white/70">
              Con un sito d&apos;ordine tuo, il cliente scrive da solo quello che
              vuole, sceglie l&apos;orario in cui passa e tu stampi la comanda
              già pronta.
            </p>
          </div>

          <ul className="space-y-4">
            {[
              "Meno telefonate durante il servizio",
              "Nessun ordine frainteso: è scritto tutto",
              "Il cliente arriva quando l'ordine è davvero pronto",
              "Prezzi e disponibilità sempre aggiornati",
              "Funziona su qualunque telefono, senza app",
              "Puoi cambiare il menu da solo, in trenta secondi",
            ].map((item) => (
              <li key={item} className="flex gap-3 text-lg">
                <span aria-hidden="true" className="text-[#E4572E]">
                  ✓
                </span>
                <span className="text-white/80">{item}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* ── Chiusura ─────────────────────────────────────────────── */}
      <section className="app-container py-20 text-center">
        <h2 className="text-3xl sm:text-5xl">Vuoi vederlo sul tuo menu?</h2>
        <p className="mx-auto mt-4 max-w-xl text-lg text-white/65">
          Ti prepariamo una versione dimostrativa con il nome, i colori e i
          piatti del tuo locale. Poi decidi.
        </p>
        <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
          <a
            href={`mailto:${CONTACT_EMAIL}?subject=Richiesta%20demo`}
            className="inline-flex h-14 items-center justify-center rounded-xl bg-[#E4572E] px-8 font-semibold text-white transition-colors hover:bg-[#c9451f]"
          >
            Richiedi una demo
          </a>
          <a
            href={`tel:${CONTACT_PHONE.replace(/\s/g, "")}`}
            className="inline-flex h-14 items-center justify-center rounded-xl border border-white/20 px-8 font-semibold transition-colors hover:bg-white/10"
          >
            Chiama {CONTACT_PHONE}
          </a>
        </div>
      </section>

      {/* ── Piè di pagina ────────────────────────────────────────── */}
      <footer className="border-t border-white/10">
        <div className="app-container flex flex-col gap-4 py-8 text-sm text-white/50 sm:flex-row sm:items-center sm:justify-between">
          <p>
            {BRAND_NAME} — sistema di ordini da asporto per ristoranti. Versione
            BETA.
          </p>
          <div className="flex flex-wrap gap-x-5 gap-y-2">
            <Link href={demo} className="hover:text-white">
              Demo cliente
            </Link>
            <Link href="/admin" className="hover:text-white">
              Area ristorante
            </Link>
            <a href={`mailto:${CONTACT_EMAIL}?subject=Richiesta%20demo`} className="hover:text-white">
              {CONTACT_EMAIL}
            </a>
            <a href={`tel:${CONTACT_PHONE.replace(/\s/g, "")}`} className="hover:text-white">
              {CONTACT_PHONE}
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
