"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/money";
import { Button } from "@/components/ui/Button";
import { QuantityStepper } from "@/components/ui/QuantityStepper";
import { OptionList } from "@/components/ui/OptionList";
import { ProductModal } from "./ProductModal";
import type { CartLine, MenuProduct, RestaurantView } from "@/types";
import { ShoppingBasket } from "lucide-react";

/**
 * CARRELLO
 * Mostra ogni riga con le sue personalizzazioni e permette di
 * modificarla, cambiarne la quantità o eliminarla.
 */
export function CartView({
  restaurant,
  products,
}: {
  restaurant: RestaurantView;
  products: MenuProduct[];
}) {
  const router = useRouter();
  const { lines, subtotal, setQuantity, removeLine, updateLine, ready } = useCart();
  const [editing, setEditing] = useState<CartLine | null>(null);

  const currency = restaurant.currency;
  const serviceFee = restaurant.serviceFee;
  const total = subtotal + (lines.length > 0 ? serviceFee : 0);
  const belowMinimum =
    restaurant.minimumOrder > 0 && subtotal < restaurant.minimumOrder;
  const missing = restaurant.minimumOrder - subtotal;

  const editingProduct = editing
    ? (products.find((p) => p.id === editing.productId) ?? null)
    : null;

  if (!ready) {
    return (
      <div className="app-container py-16 text-center text-muted">
        Caricamento del carrello…
      </div>
    );
  }

  if (lines.length === 0) {
    return (
      <div className="app-container flex flex-col items-center py-20 text-center">
        <span className="flex h-16 w-16 items-center justify-center rounded-2xl bg-brand-soft text-brand">
          <ShoppingBasket size={32} strokeWidth={1.7} aria-hidden="true" />
        </span>
        <h1 className="mt-4 text-2xl">Il carrello è vuoto</h1>
        <p className="mt-2 max-w-sm text-muted">
          Aggiungi qualcosa dal menu e torna qui per completare l&apos;ordine.
        </p>
        <Link
          href={`/r/${restaurant.slug}/menu`}
          className="mt-6 inline-flex h-12 items-center justify-center rounded-xl bg-brand px-6 font-semibold text-brand-contrast transition-colors hover:bg-brand-dark"
        >
          Vai al menu
        </Link>
      </div>
    );
  }

  return (
    <div className="app-container py-6 pb-28 sm:py-10">
      <div className="mb-6 flex items-center justify-between gap-4">
        <h1 className="text-3xl">Il tuo ordine</h1>
        <Link
          href={`/r/${restaurant.slug}/menu`}
          className="shrink-0 text-sm font-semibold text-brand hover:underline"
        >
          + Aggiungi altro
        </Link>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        {/* ── Righe del carrello ─────────────────────────────────── */}
        <ul className="space-y-3">
          {lines.map((line) => (
            <li
              key={line.lineId}
              className="rounded-2xl border border-line bg-surface p-4"
            >
              <div className="flex gap-3.5">
                <div className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-canvas-deep">
                  {line.imageUrl && (
                    <Image
                      src={line.imageUrl}
                      alt=""
                      fill
                      sizes="64px"
                      className="object-cover"
                    />
                  )}
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-start justify-between gap-3">
                    <h2 className="font-display text-lg leading-snug">
                      <span className="tabular-nums">{line.quantity}×</span>{" "}
                      {line.productName}
                    </h2>
                    <span className="shrink-0 font-semibold tabular-nums">
                      {formatPrice(line.unitPrice * line.quantity, currency)}
                    </span>
                  </div>

                  <OptionList
                    options={line.options}
                    currency={currency}
                    showPrices
                    className="mt-1.5"
                  />

                  {line.notes && (
                    <p className="mt-1.5 rounded-lg bg-canvas px-2.5 py-1.5 text-sm italic text-muted">
                      «{line.notes}»
                    </p>
                  )}
                </div>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-3">
                <QuantityStepper
                  size="sm"
                  value={line.quantity}
                  onChange={(q) => setQuantity(line.lineId, q)}
                  min={1}
                  max={line.maxQuantity || 99}
                  label={`Quantità di ${line.productName}`}
                />

                <div className="flex gap-1">
                  {products.some((p) => p.id === line.productId) && (
                    <button
                      type="button"
                      onClick={() => setEditing(line)}
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-brand hover:bg-brand-softer"
                    >
                      Modifica
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => removeLine(line.lineId)}
                    className="rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:bg-canvas-deep hover:text-[#b91c1c]"
                  >
                    Elimina
                    <span className="sr-only"> {line.productName}</span>
                  </button>
                </div>
              </div>
            </li>
          ))}
        </ul>

        {/* ── Riepilogo ──────────────────────────────────────────── */}
        <aside className="rounded-2xl border border-line bg-surface p-5 lg:sticky lg:top-24">
          <h2 className="font-display text-xl">Riepilogo</h2>

          <dl className="mt-4 space-y-2 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-muted">Subtotale</dt>
              <dd className="tabular-nums">{formatPrice(subtotal, currency)}</dd>
            </div>
            {serviceFee > 0 && (
              <div className="flex justify-between">
                <dt className="text-muted">{restaurant.serviceFeeLabel}</dt>
                <dd className="tabular-nums">{formatPrice(serviceFee, currency)}</dd>
              </div>
            )}
            <div className="flex justify-between border-t border-line pt-3 text-lg font-semibold">
              <dt>Totale</dt>
              <dd className="tabular-nums">{formatPrice(total, currency)}</dd>
            </div>
          </dl>

          {belowMinimum && (
            <p
              role="alert"
              className="mt-4 rounded-xl bg-brand-soft px-3.5 py-3 text-sm font-medium text-brand"
            >
              L&apos;ordine minimo è {formatPrice(restaurant.minimumOrder, currency)}.
              Aggiungi ancora {formatPrice(missing, currency)} per continuare.
            </p>
          )}

          <Button
            size="lg"
            fullWidth
            className="mt-5"
            disabled={belowMinimum}
            onClick={() => router.push(`/r/${restaurant.slug}/checkout`)}
          >
            Continua
          </Button>

          <p className="mt-3 text-center text-xs text-muted">
            Al passo successivo scegli giorno e orario di ritiro.
          </p>
        </aside>
      </div>

      {/* Modifica di una riga già nel carrello */}
      <ProductModal
        product={editingProduct}
        currency={currency}
        open={Boolean(editing && editingProduct)}
        onClose={() => setEditing(null)}
        editing={
          editing
            ? {
                quantity: editing.quantity,
                optionIds: editing.options.map((o) => o.id),
                notes: editing.notes,
              }
            : null
        }
        onConfirm={(line) => {
          if (editing) updateLine(editing.lineId, line);
          setEditing(null);
        }}
      />
    </div>
  );
}
