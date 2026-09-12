"use client";

import { useEffect, useRef } from "react";
import type { MenuCategory } from "@/types";
import { CategoryIcon } from "@/components/ui/CategoryIcon";

/**
 * Barra orizzontale delle categorie, sempre visibile sotto
 * l'intestazione. Le categorie sono generate dai dati: aggiungerne una
 * nel menu la fa comparire qui automaticamente.
 */
export function CategoryNav({
  categories,
  activeSlug,
  onSelect,
}: {
  categories: MenuCategory[];
  activeSlug: string;
  onSelect: (slug: string) => void;
}) {
  const containerRef = useRef<HTMLDivElement>(null);

  // Mantiene la categoria attiva sempre visibile mentre si scorre la pagina
  useEffect(() => {
    const container = containerRef.current;
    const active = container?.querySelector<HTMLElement>(
      `[data-slug="${activeSlug}"]`,
    );
    if (!container || !active) return;

    const offset =
      active.offsetLeft - container.offsetWidth / 2 + active.offsetWidth / 2;
    container.scrollTo({ left: Math.max(0, offset), behavior: "smooth" });
  }, [activeSlug]);

  return (
    <div className="sticky top-16 z-30 bg-canvas/95 backdrop-blur">
      <nav aria-label="Categorie del menu">
        <div
          ref={containerRef}
          className="no-scrollbar app-container flex gap-3 overflow-x-auto py-4"
        >
          {categories.map((category) => {
            const isActive = category.slug === activeSlug;
            return (
              <button
                key={category.id}
                type="button"
                data-slug={category.slug}
                onClick={() => onSelect(category.slug)}
                aria-current={isActive ? "true" : undefined}
                className={[
                  "category-bubble flex shrink-0 flex-col items-center gap-1.5 text-sm font-semibold",
                  isActive
                    ? "is-active text-brand"
                    : "text-muted",
                ].join(" ")}
              >
                <span className="category-bubble-icon"><CategoryIcon value={category.emoji} name={category.name} size={24} /></span>
                {category.name}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
