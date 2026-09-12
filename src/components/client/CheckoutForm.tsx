"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart, cartLinesToPayload } from "@/lib/cart-context";
import { formatPrice } from "@/lib/money";
import { Button } from "@/components/ui/Button";
import { TextField, TextAreaField } from "@/components/ui/Field";
import { OptionList } from "@/components/ui/OptionList";
import { PickupTimeSelector, type PickupSelection } from "./PickupTimeSelector";
import type { PickupDay } from "@/lib/pickup-slots";
import type { RestaurantView } from "@/types";
import type { CheckoutCustomer } from "@/lib/checkout-profile";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  CHECKOUT
 *  Un'unica schermata con tre blocchi: orario di ritiro, dati del
 *  cliente, metodo di pagamento. Su smartphone si scorre una volta
 *  sola: meno passaggi significa meno ordini abbandonati.
 * ═══════════════════════════════════════════════════════════════════
 */
export function CheckoutForm({
  restaurant,
  initialDays,
  initialCustomer,
}: {
  restaurant: RestaurantView;
  initialDays: PickupDay[];
  initialCustomer: CheckoutCustomer;
}) {
  const router = useRouter();
  const { lines, subtotal, clear, ready } = useCart();

  const [days, setDays] = useState(initialDays);
  const [pickup, setPickup] = useState<PickupSelection | null>(null);
  const [firstName, setFirstName] = useState(initialCustomer.firstName);
  const [lastName, setLastName] = useState(initialCustomer.lastName);
  const [phone, setPhone] = useState(initialCustomer.phone);
  const [email, setEmail] = useState(initialCustomer.email);
  const [notes, setNotes] = useState("");

  const enabledMethods = restaurant.paymentMethods.filter((m) => m.enabled);
  const [paymentMethod, setPaymentMethod] = useState(
    enabledMethods[0]?.id ?? "PICKUP",
  );

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [formErrors, setFormErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const currency = restaurant.currency;
  const serviceFee = restaurant.serviceFee;
  const total = subtotal + serviceFee;

  /** Validazione immediata nel browser. Il server ricontrolla comunque tutto. */
  function validate(): boolean {
    const errors: Record<string, string> = {};

    if (firstName.trim().length < 2) errors.firstName = "Inserisci il tuo nome.";
    if (lastName.trim().length < 2) errors.lastName = "Inserisci il tuo cognome.";
    if (!/^[+]?[\d\s.\-()]{6,20}$/.test(phone.trim())) {
      errors.phone = "Inserisci un numero di telefono valido.";
    }
    if (email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "L'indirizzo email non è valido.";
    }
    if (!pickup) errors.pickup = "Scegli il giorno e l'orario di ritiro.";

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setFormErrors([]);

    if (lines.length === 0) {
      setFormErrors(["Il carrello è vuoto."]);
      return;
    }
    if (!validate()) {
      document
        .querySelector<HTMLElement>('[role="alert"]')
        ?.scrollIntoView({ behavior: "smooth", block: "center" });
      return;
    }

    setSubmitting(true);
    try {
      const response = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          slug: restaurant.slug,
          items: cartLinesToPayload(lines),
          pickupDate: pickup!.date,
          pickupTime: pickup!.time,
          customer: {
            firstName: firstName.trim(),
            lastName: lastName.trim(),
            phone: phone.trim(),
            email: email.trim(),
          },
          notes: notes.trim(),
          paymentMethod,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        setFormErrors(data.errors ?? ["Non è stato possibile inviare l'ordine."]);
        // Se il problema è l'orario, ricarichiamo gli orari disponibili.
        const slotsChanged = (data.errors ?? []).some((e: string) =>
          /orario|giorno|chius/i.test(e),
        );
        if (slotsChanged) {
          const refreshed = await fetch(
            `/api/pickup-slots?slug=${restaurant.slug}`,
          ).then((r) => r.json());
          setDays(refreshed.days ?? []);
          setPickup(null);
        }
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }

      clear();
      router.push(`/r/${restaurant.slug}/ordine/${data.orderNumber}`);
    } catch {
      setFormErrors([
        "Connessione non riuscita. Controlla la rete e riprova.",
      ]);
    } finally {
      setSubmitting(false);
    }
  }

  if (ready && lines.length === 0) {
    return (
      <div className="app-container flex flex-col items-center py-20 text-center">
        <h1 className="text-2xl">Il carrello è vuoto</h1>
        <p className="mt-2 text-muted">
          Aggiungi qualcosa dal menu prima di continuare.
        </p>
        <Link
          href={`/r/${restaurant.slug}/menu`}
          className="mt-6 inline-flex h-12 items-center rounded-xl bg-brand px-6 font-semibold text-brand-contrast"
        >
          Vai al menu
        </Link>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} noValidate className="app-container py-6 sm:py-10">
      <div className="mb-6">
        <Link
          href={`/r/${restaurant.slug}/carrello`}
          className="text-sm font-semibold text-brand hover:underline"
        >
          ← Torna al carrello
        </Link>
        <h1 className="mt-2 text-3xl">Completa l&apos;ordine</h1>
      </div>

      {formErrors.length > 0 && (
        <div
          role="alert"
          className="mb-6 rounded-2xl border border-[#f1c9c9] bg-[#fdf2f2] p-4"
        >
          <p className="font-semibold text-[#b91c1c]">
            Controlla questi punti prima di continuare:
          </p>
          <ul className="mt-2 list-inside list-disc space-y-1 text-sm text-[#b91c1c]">
            {formErrors.map((error) => (
              <li key={error}>{error}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="space-y-6">
          {/* 1. Orario di ritiro */}
          <PickupTimeSelector
            days={days}
            value={pickup}
            onChange={(selection) => {
              setPickup(selection);
              setFieldErrors((e) => ({ ...e, pickup: "" }));
            }}
            emptyMessage={restaurant.messages.noSlotsAvailable}
            error={fieldErrors.pickup || undefined}
          />

          {/* 2. Dati del cliente */}
          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-display text-xl">I tuoi dati</h2>
            <p className="mt-1 text-sm text-muted">
              Ci servono per riconoscere il tuo ordine al ritiro.
            </p>
            {initialCustomer.firstName && (
              <p className="mt-3 rounded-xl bg-brand-soft px-3.5 py-2.5 text-sm font-medium text-brand">
                Dati caricati dal tuo profilo. Puoi modificarli per questo ordine.
              </p>
            )}

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <TextField
                label="Nome"
                required
                autoComplete="given-name"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                error={fieldErrors.firstName}
                placeholder="Mario"
              />
              <TextField
                label="Cognome"
                required
                autoComplete="family-name"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                error={fieldErrors.lastName}
                placeholder="Rossi"
              />
              <TextField
                label="Telefono"
                required
                type="tel"
                inputMode="tel"
                autoComplete="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                error={fieldErrors.phone}
                placeholder="333 1234567"
                hint="Ti chiamiamo solo se serve."
              />
              <TextField
                label="Email"
                type="email"
                inputMode="email"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                error={fieldErrors.email}
                placeholder="mario.rossi@email.it"
              />
            </div>

            <div className="mt-4">
              <TextAreaField
                label="Note per il ristorante"
                value={notes}
                onChange={(e) => setNotes(e.target.value.slice(0, 500))}
                placeholder="Es. arrivo con 10 minuti di ritardo"
              />
            </div>
          </section>

          {/* 3. Pagamento */}
          <section className="rounded-2xl border border-line bg-surface p-5">
            <h2 className="font-display text-xl">Pagamento</h2>
            <div className="mt-4 space-y-2">
              {enabledMethods.map((method) => (
                <label
                  key={method.id}
                  className={[
                    "flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition-colors",
                    paymentMethod === method.id
                      ? "border-brand bg-brand-softer"
                      : "border-line hover:bg-canvas",
                  ].join(" ")}
                >
                  <input
                    type="radio"
                    name="pagamento"
                    value={method.id}
                    checked={paymentMethod === method.id}
                    onChange={() => setPaymentMethod(method.id)}
                    className="mt-0.5 h-5 w-5 accent-[var(--brand)]"
                  />
                  <span>
                    <span className="block font-semibold">{method.label}</span>
                    {method.description && (
                      <span className="mt-0.5 block text-sm text-muted">
                        {method.description}
                      </span>
                    )}
                  </span>
                </label>
              ))}
            </div>
            {restaurant.messages.checkoutNote && (
              <p className="mt-4 text-sm text-muted">
                {restaurant.messages.checkoutNote}
              </p>
            )}
          </section>
        </div>

        {/* ── Riepilogo ─────────────────────────────────────────── */}
        <aside className="rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-24">
          <h2 className="font-display text-xl">Il tuo ordine</h2>

          <ul className="mt-4 space-y-3 border-b border-line pb-4">
            {lines.map((line) => (
              <li key={line.lineId} className="text-sm">
                <div className="flex justify-between gap-3 font-medium">
                  <span>
                    <span className="tabular-nums">{line.quantity}×</span>{" "}
                    {line.productName}
                  </span>
                  <span className="shrink-0 tabular-nums">
                    {formatPrice(line.unitPrice * line.quantity, currency)}
                  </span>
                </div>
                <OptionList options={line.options} className="mt-0.5 text-xs" />
                {line.notes && (
                  <p className="mt-0.5 text-xs italic text-faint">
                    «{line.notes}»
                  </p>
                )}
              </li>
            ))}
          </ul>

          <dl className="mt-4 space-y-2 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotale</dt>
              <dd className="tabular-nums">{formatPrice(subtotal, currency)}</dd>
            </div>
            {serviceFee > 0 && (
              <div className="flex justify-between">
                <dt className="text-muted">{restaurant.serviceFeeLabel}</dt>
                <dd className="tabular-nums">
                  {formatPrice(serviceFee, currency)}
                </dd>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold">
              <dt>Totale</dt>
              <dd className="tabular-nums">{formatPrice(total, currency)}</dd>
            </div>
          </dl>

          <Button
            type="submit"
            size="lg"
            fullWidth
            className="mt-5"
            disabled={submitting}
          >
            {submitting ? "Invio in corso…" : "Conferma ordine"}
          </Button>

          <p className="mt-3 text-center text-xs text-muted">
            Confermando invii l&apos;ordine a {restaurant.name}. Nessun
            pagamento viene addebitato ora.
          </p>
        </aside>
      </div>
    </form>
  );
}
