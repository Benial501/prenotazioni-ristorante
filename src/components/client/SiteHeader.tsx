"use client";

import Link from "next/link";
import Image from "next/image";
import { useCart } from "@/lib/cart-context";
import type { ClientAccountView, RestaurantView } from "@/types";
import { Utensils, Phone, ShoppingCart } from "lucide-react";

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
              <Utensils size={21} strokeWidth={1.8} className="text-brand" />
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
              <Phone size={20} strokeWidth={1.8} aria-hidden="true" />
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
            <ShoppingCart size={20} strokeWidth={1.8} aria-hidden="true" />
            <span className="text-sm tabular-nums">{itemCount}</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
