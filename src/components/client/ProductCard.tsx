"use client";

import Image from "next/image";
import { formatPrice } from "@/lib/money";
import { Badge } from "@/components/ui/Badge";
import type { MenuProduct } from "@/types";

/**
 * Riga prodotto del menu.
 * Layout pensato prima per lo smartphone: testo a sinistra, immagine
 * quadrata a destra, pulsante "Aggiungi" sempre visibile.
 */
export function ProductCard({
  product,
  currency,
  onSelect,
}: {
  product: MenuProduct;
  currency: string;
  onSelect: (product: MenuProduct) => void;
}) {
  const hasOptions = product.optionGroups.length > 0;

  return (
    <article className="product-card group relative flex min-w-0 flex-col overflow-hidden bg-surface">
      <div className="relative aspect-[1/0.82] w-full overflow-hidden bg-canvas-deep">
        {product.imageUrl && (
          <Image
            src={product.imageUrl}
            alt=""
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 360px"
            className="object-cover transition-transform duration-500 group-hover:scale-105"
          />
        )}
        <button
          type="button"
          onClick={() => onSelect(product)}
          className="absolute bottom-2 right-2 z-10 flex h-9 w-9 items-center justify-center rounded-full bg-surface text-xl font-medium text-ink shadow-[var(--shadow-soft)] transition-transform active:scale-90"
          aria-label={`Aggiungi ${product.name} al carrello`}
        >
          +
        </button>
      </div>

      <div className="flex min-w-0 flex-1 flex-col p-3 sm:p-4">
        {product.badge && (
          <Badge className="mb-1.5 self-start">{product.badge}</Badge>
        )}

        <h3 className="font-display text-[16px] leading-snug font-semibold sm:text-lg">
          {/* Il link copre tutta la card: tutta la riga è cliccabile */}
          <button
            type="button"
            onClick={() => onSelect(product)}
            className="text-left after:absolute after:inset-0 after:content-['']"
          >
            {product.name}
          </button>
        </h3>

        {product.description && (
          <p className="mt-1 line-clamp-2 text-[13px] leading-relaxed text-muted sm:text-sm">
            {product.description}
          </p>
        )}

        <div className="mt-auto flex flex-wrap items-center gap-x-2 gap-y-0.5 pt-3">
          <span className="font-bold tabular-nums text-brand">
            {formatPrice(product.basePrice, currency)}
          </span>
          {hasOptions && (
            <span className="text-xs text-faint">personalizzabile</span>
          )}
        </div>
      </div>
    </article>
  );
}
