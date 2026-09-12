"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { RestaurantView } from "@/types";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  IMPOSTAZIONI RISTORANTE
 *
 *  Nome, contatti, colori, ordine minimo, metodi di pagamento e i
 *  messaggi che il cliente legge sul sito. Sono gli stessi campi del
 *  file config/restaurant.config.ts: quello serve per partire, questa
 *  schermata per le modifiche di tutti i giorni.
 * ═══════════════════════════════════════════════════════════════════
 */

const centsToInput = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");

export function SettingsEditor({ restaurant }: { restaurant: RestaurantView }) {
  const router = useRouter();

  const [form, setForm] = useState({
    name: restaurant.name,
    description: restaurant.description,
    phone: restaurant.phone,
    email: restaurant.email,
    address: restaurant.address,
    city: restaurant.city,
    zipCode: restaurant.zipCode,
    vatNumber: restaurant.vatNumber,
    logoUrl: restaurant.logoUrl ?? "",
    logoEmoji: restaurant.logoEmoji,
    primaryColor: restaurant.primaryColor,
    secondaryColor: restaurant.secondaryColor,
    minimumOrder: centsToInput(restaurant.minimumOrder),
    serviceFee: centsToInput(restaurant.serviceFee),
    serviceFeeLabel: restaurant.serviceFeeLabel,
  });

  const [paymentMethods, setPaymentMethods] = useState(
    restaurant.paymentMethods.map((m) => ({ ...m, description: m.description ?? "" })),
  );
  const [messages, setMessages] = useState(restaurant.messages);

  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; text: string } | null>(
    null,
  );

  const set = (key: keyof typeof form) => (value: string) =>
    setForm((current) => ({ ...current, [key]: value }));

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setFeedback(null);

    try {
      const response = await fetch("/api/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, paymentMethods, messages }),
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        setFeedback({ ok: false, text: data.error ?? "Salvataggio non riuscito." });
        return;
      }
      setFeedback({ ok: true, text: "Impostazioni salvate." });
      router.refresh();
    } catch {
      setFeedback({ ok: false, text: "Connessione non riuscita." });
    } finally {
      setSaving(false);
    }
  }

  const input =
    "h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-[15px]";
  const label = "mb-1 block text-sm font-semibold";

  return (
    <form onSubmit={save} className="max-w-3xl pb-8">
      {feedback && (
        <p
          role="alert"
          className={`mb-5 rounded-xl px-4 py-3 font-medium ${
            feedback.ok
              ? "border border-[#bbf7d0] bg-[#f0fdf4] text-[#15803d]"
              : "border border-[#f1c9c9] bg-[#fdf2f2] text-[#b91c1c]"
          }`}
        >
          {feedback.text}
        </p>
      )}

      {/* ── Identità ────────────────────────────────────────────── */}
      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-xl">Dati del ristorante</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="s-nome" className={label}>
              Nome
            </label>
            <input
              id="s-nome"
              value={form.name}
              onChange={(e) => set("name")(e.target.value)}
              className={input}
              required
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="s-descrizione" className={label}>
              Descrizione
            </label>
            <textarea
              id="s-descrizione"
              value={form.description}
              onChange={(e) => set("description")(e.target.value)}
              rows={2}
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-3 text-[15px]"
            />
          </div>
          <div>
            <label htmlFor="s-telefono" className={label}>
              Telefono
            </label>
            <input
              id="s-telefono"
              value={form.phone}
              onChange={(e) => set("phone")(e.target.value)}
              className={input}
            />
          </div>
          <div>
            <label htmlFor="s-email" className={label}>
              Email
            </label>
            <input
              id="s-email"
              type="email"
              value={form.email}
              onChange={(e) => set("email")(e.target.value)}
              className={input}
            />
          </div>
          <div>
            <label htmlFor="s-indirizzo" className={label}>
              Indirizzo
            </label>
            <input
              id="s-indirizzo"
              value={form.address}
              onChange={(e) => set("address")(e.target.value)}
              className={input}
            />
          </div>
          <div className="grid grid-cols-[100px_1fr] gap-3">
            <div>
              <label htmlFor="s-cap" className={label}>
                CAP
              </label>
              <input
                id="s-cap"
                value={form.zipCode}
                onChange={(e) => set("zipCode")(e.target.value)}
                className={input}
              />
            </div>
            <div>
              <label htmlFor="s-citta" className={label}>
                Città
              </label>
              <input
                id="s-citta"
                value={form.city}
                onChange={(e) => set("city")(e.target.value)}
                className={input}
              />
            </div>
          </div>
          <div>
            <label htmlFor="s-piva" className={label}>
              Partita IVA
            </label>
            <input
              id="s-piva"
              value={form.vatNumber}
              onChange={(e) => set("vatNumber")(e.target.value)}
              className={input}
            />
          </div>
        </div>
      </section>

      {/* ── Aspetto ─────────────────────────────────────────────── */}
      <section className="mt-5 rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-xl">Logo e colori</h2>
        <p className="mt-1 text-sm text-muted">
          I due colori vengono applicati a pulsanti, badge e accenti di tutto il
          sito. Salva e ricarica per vederli.
        </p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="s-logo" className={label}>
              Percorso del logo
            </label>
            <input
              id="s-logo"
              value={form.logoUrl}
              onChange={(e) => set("logoUrl")(e.target.value)}
              placeholder="/images/logo.svg"
              className={input}
            />
            <p className="mt-1 text-xs text-muted">
              Metti il file in <code>public/images/</code>. Lascia vuoto per usare
              l&apos;emoji.
            </p>
          </div>
          <div>
            <label htmlFor="s-emoji" className={label}>
              Emoji di riserva
            </label>
            <input
              id="s-emoji"
              value={form.logoEmoji}
              onChange={(e) => set("logoEmoji")(e.target.value)}
              className={input}
            />
          </div>

          {(
            [
              ["primaryColor", "Colore principale"],
              ["secondaryColor", "Colore secondario"],
            ] as const
          ).map(([key, text]) => (
            <div key={key}>
              <label htmlFor={`s-${key}`} className={label}>
                {text}
              </label>
              <div className="flex gap-2">
                <input
                  id={`s-${key}`}
                  type="color"
                  value={form[key]}
                  onChange={(e) => set(key)(e.target.value)}
                  className="h-11 w-14 cursor-pointer rounded-xl border border-line bg-surface p-1"
                />
                <input
                  value={form[key]}
                  onChange={(e) => set(key)(e.target.value)}
                  aria-label={`${text} in formato esadecimale`}
                  className={`${input} font-mono uppercase`}
                />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── Regole d'ordine ─────────────────────────────────────── */}
      <section className="mt-5 rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-xl">Ordine minimo e costi</h2>
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <div>
            <label htmlFor="s-minimo" className={label}>
              Ordine minimo (€)
            </label>
            <input
              id="s-minimo"
              value={form.minimumOrder}
              onChange={(e) => set("minimumOrder")(e.target.value)}
              inputMode="decimal"
              className={input}
            />
            <p className="mt-1 text-xs text-muted">0 = nessun minimo</p>
          </div>
          <div>
            <label htmlFor="s-costo" className={label}>
              Costo fisso per ordine (€)
            </label>
            <input
              id="s-costo"
              value={form.serviceFee}
              onChange={(e) => set("serviceFee")(e.target.value)}
              inputMode="decimal"
              className={input}
            />
          </div>
          <div>
            <label htmlFor="s-costo-nome" className={label}>
              Come si chiama questo costo
            </label>
            <input
              id="s-costo-nome"
              value={form.serviceFeeLabel}
              onChange={(e) => set("serviceFeeLabel")(e.target.value)}
              className={input}
            />
          </div>
        </div>
      </section>

      {/* ── Pagamenti ───────────────────────────────────────────── */}
      <section className="mt-5 rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-xl">Metodi di pagamento</h2>
        <p className="mt-1 text-sm text-muted">
          Nella versione BETA non ci sono pagamenti online reali collegati:
          attiva solo &laquo;Paga al ritiro&raquo;.
        </p>

        <ul className="mt-5 space-y-3">
          {paymentMethods.map((method, index) => (
            <li key={method.id} className="rounded-xl border border-line p-4">
              <div className="flex flex-wrap items-center gap-3">
                <label className="flex items-center gap-2 font-semibold">
                  <input
                    type="checkbox"
                    checked={method.enabled}
                    onChange={(e) =>
                      setPaymentMethods((current) =>
                        current.map((m, i) =>
                          i === index ? { ...m, enabled: e.target.checked } : m,
                        ),
                      )
                    }
                    className="h-5 w-5 accent-[var(--brand)]"
                  />
                  Attivo
                </label>
                <input
                  value={method.label}
                  onChange={(e) =>
                    setPaymentMethods((current) =>
                      current.map((m, i) =>
                        i === index ? { ...m, label: e.target.value } : m,
                      ),
                    )
                  }
                  aria-label="Nome del metodo di pagamento"
                  className="h-10 min-w-[180px] flex-1 rounded-xl border border-line px-3"
                />
              </div>
              <input
                value={method.description}
                onChange={(e) =>
                  setPaymentMethods((current) =>
                    current.map((m, i) =>
                      i === index ? { ...m, description: e.target.value } : m,
                    ),
                  )
                }
                aria-label="Descrizione del metodo di pagamento"
                placeholder="Descrizione mostrata al cliente"
                className="mt-2 h-10 w-full rounded-xl border border-line px-3 text-sm"
              />
            </li>
          ))}
        </ul>
      </section>

      {/* ── Messaggi ────────────────────────────────────────────── */}
      <section className="mt-5 rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-xl">Testi mostrati ai clienti</h2>

        <div className="mt-5 grid gap-4">
          {(
            [
              ["heroTitle", "Titolo della homepage"],
              ["heroSubtitle", "Sottotitolo della homepage"],
              ["heroCta", "Testo del pulsante principale"],
              ["noticeBanner", "Avviso in cima al menu (vuoto = nascosto)"],
              ["orderConfirmed", "Messaggio di conferma ordine"],
              ["noSlotsAvailable", "Messaggio quando non ci sono orari"],
              ["checkoutNote", "Nota sotto il pagamento"],
            ] as const
          ).map(([key, text]) => (
            <div key={key}>
              <label htmlFor={`m-${key}`} className={label}>
                {text}
              </label>
              <input
                id={`m-${key}`}
                value={messages[key]}
                onChange={(e) =>
                  setMessages((current) => ({ ...current, [key]: e.target.value }))
                }
                className={input}
              />
              {key === "orderConfirmed" && (
                <p className="mt-1 text-xs text-muted">
                  Scrivi <code>{"{ora}"}</code> dove vuoi che compaia l&apos;orario
                  di ritiro.
                </p>
              )}
            </div>
          ))}
        </div>
      </section>

      <div className="sticky bottom-0 mt-5 border-t border-line bg-canvas/95 py-4 backdrop-blur">
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? "Salvataggio…" : "Salva impostazioni"}
        </Button>
      </div>
    </form>
  );
}
