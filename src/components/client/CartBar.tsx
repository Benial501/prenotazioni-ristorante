"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCart } from "@/lib/cart-context";
import { formatPrice } from "@/lib/money";

/**
 * Barra fissa in fondo allo schermo con il riepilogo del carrello.
 * È il modo più rapido per arrivare all'ordine da smartphone.
 * Si nasconde da sola nelle pagine in cui sarebbe ridondante.
 */
export function CartBar({
  slug,
  currency,
}: {
  slug: string;
  currency: string;
}) {
  const { itemCount, subtotal } = useCart();
  const pathname = usePathname();

  const hiddenOn = ["/carrello", "/checkout", "/ordine"];
  const isHidden = hiddenOn.some((segment) => pathname.includes(segment));

  if (itemCount === 0 || isHidden) return null;

  return (
    <div className="sticky bottom-[4.75rem] z-40 border-t border-line bg-surface/95 p-3 backdrop-blur md:bottom-0 md:pb-[max(0.75rem,env(safe-area-inset-bottom))]">
      <div className="app-container">
        <Link
          href={`/r/${slug}/carrello`}
          className="flex h-14 w-full items-center justify-between rounded-xl bg-brand px-5 font-semibold text-brand-contrast transition-colors hover:bg-brand-dark"
        >
          <span className="flex items-center gap-2.5">
            <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-black/20 px-2 text-sm tabular-nums">
              {itemCount}
            </span>
            Vai al carrello
          </span>
          <span className="tabular-nums">{formatPrice(subtotal, currency)}</span>
        </Link>
      </div>
    </div>
  );
}
