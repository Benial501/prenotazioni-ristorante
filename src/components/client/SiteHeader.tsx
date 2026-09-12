"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/lib/cart-context";
import type { ClientAccountView, RestaurantView } from "@/types";

/**
 * Intestazione del sito cliente.
 * Logo, nome del ristorante, pulsante telefono e carrello sempre
 * raggiungibile in alto a destra.
 */
export function SiteHeader({ restaurant, account }: { restaurant: RestaurantView; account: ClientAccountView | null }) {
  const { itemCount } = useCart();
  const base = `/r/${restaurant.slug}`;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-surface/95 backdrop-blur">
      <div className="app-container flex h-16 items-center gap-3">
        <Link
          href={base}
          className="flex min-w-0 items-center gap-2.5"
          aria-label={`${restaurant.name} — vai alla home`}
        >
          {restaurant.logoUrl ? (
            <Image
              src={restaurant.logoUrl}
              alt=""
              width={40}
              height={40}
              className="h-10 w-10 shrink-0 rounded-full"
            />
          ) : (
            <span
              aria-hidden="true"
              className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft text-xl"
            >
              {restaurant.logoEmoji}
            </span>
          )}
          <span className="truncate font-display text-lg font-semibold sm:text-xl">
            {restaurant.name}
          </span>
        </Link>

        <nav className="ml-auto hidden items-center gap-1 md:flex">
          <Link
            href={`${base}/menu`}
            className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-canvas-deep hover:text-ink"
          >
            Menu
          </Link>
          <Link
            href={account?.role === "RESTAURANT" ? "/admin/ordini" : account ? "/profilo" : `/accedi?next=${base}/menu`}
            className="rounded-lg px-3 py-2 text-sm font-medium text-muted hover:bg-canvas-deep hover:text-ink"
          >
            {account?.role === "RESTAURANT" ? "Ordini" : account ? "Profilo" : "Accedi"}
          </Link>
        </nav>

        <div className="ml-auto flex items-center gap-2 md:ml-2">
          {restaurant.phone && (
            <a
              href={`tel:${restaurant.phone.replace(/\s/g, "")}`}
              className="hidden h-11 w-11 items-center justify-center rounded-full border border-line text-ink transition-colors hover:bg-canvas-deep sm:flex"
              aria-label={`Chiama ${restaurant.name} al numero ${restaurant.phone}`}
            >
              <PhoneIcon />
            </a>
          )}

          <Link
            href={`${base}/carrello`}
            className="relative flex h-11 items-center gap-2 rounded-full bg-brand px-4 font-semibold text-brand-contrast transition-colors hover:bg-brand-dark"
            aria-label={
              itemCount > 0
                ? `Carrello, ${itemCount} articoli`
                : "Carrello, vuoto"
            }
          >
            <CartIcon />
            <span className="text-sm tabular-nums">{itemCount}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}

function PhoneIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M6.6 3h2.2l1.6 4-2 1.2a12 12 0 0 0 5.4 5.4l1.2-2 4 1.6v2.2A2.6 2.6 0 0 1 16.4 18 13.4 13.4 0 0 1 6 7.6 2.6 2.6 0 0 1 6.6 3Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CartIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M3 4h2l2.2 10.2a2 2 0 0 0 2 1.6h7.1a2 2 0 0 0 2-1.5L20 8H6"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="19.5" r="1.4" fill="currentColor" />
      <circle cx="17" cy="19.5" r="1.4" fill="currentColor" />
    </svg>
  );
}
