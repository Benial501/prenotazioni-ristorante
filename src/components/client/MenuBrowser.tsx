"use client";

import { useEffect, useRef, useState } from "react";
import { CategoryNav } from "./CategoryNav";
import { ProductCard } from "./ProductCard";
import { ProductModal } from "./ProductModal";
import { useCart } from "@/lib/cart-context";
import { filterMenuCategories } from "@/lib/menu-search";
import type { CartLine, MenuCategory, MenuProduct } from "@/types";

/**
 * Menu navigabile: barra delle categorie + elenco dei prodotti.
 * Selezionando un prodotto si apre la finestra di personalizzazione.
 */
export function MenuBrowser({
  categories,
  currency,
  noticeBanner,
}: {
  categories: MenuCategory[];
  currency: string;
  noticeBanner?: string;
}) {
  const { addLine } = useCart();
  const [activeSlug, setActiveSlug] = useState(categories[0]?.slug ?? "");
  const [selected, setSelected] = useState<MenuProduct | null>(null);
  const [confirmation, setConfirmation] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const sectionRefs = useRef<Record<string, HTMLElement | null>>({});
  const isProgrammaticScroll = useRef(false);

  // Evidenzia nella barra la categoria che si sta guardando
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (isProgrammaticScroll.current) return;
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]?.target instanceof HTMLElement) {
          const slug = visible[0].target.dataset.categorySlug;
          if (slug) setActiveSlug(slug);
        }
      },
      // La zona "attiva" è la fascia sotto le barre fisse
      { rootMargin: "-140px 0px -65% 0px", threshold: 0 },
    );

    for (const element of Object.values(sectionRefs.current)) {
      if (element) observer.observe(element);
    }
    return () => observer.disconnect();
  }, [categories]);

  // Se si arriva con un ancora nell'indirizzo (/menu#pizze) va lì
  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (hash && sectionRefs.current[hash]) {
      scrollToCategory(hash);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function scrollToCategory(slug: string) {
    const element = sectionRefs.current[slug];
    if (!element) return;

    isProgrammaticScroll.current = true;
    setActiveSlug(slug);

    // 124px = altezza dell'intestazione + barra delle categorie
    const top = element.getBoundingClientRect().top + window.scrollY - 124;
    window.scrollTo({ top, behavior: "smooth" });

    window.setTimeout(() => {
      isProgrammaticScroll.current = false;
    }, 700);
  }

  function handleConfirm(line: Omit<CartLine, "lineId">) {
    addLine(line);
    setConfirmation(`${line.quantity}× ${line.productName} aggiunto al carrello`);
    window.setTimeout(() => setConfirmation(null), 2600);
  }

  if (categories.length === 0) {
    return (
      <div className="app-container py-16 text-center">
        <p className="text-muted">
          Il menu non è ancora disponibile. Torna a trovarci più tardi.
        </p>
      </div>
    );
  }

  const visibleCategories = filterMenuCategories(categories, query);

  return (
    <>
      <CategoryNav
        categories={categories}
        activeSlug={activeSlug}
        onSelect={scrollToCategory}
      />

      <div className="app-container pt-3">
        <label className="menu-search">
          <span aria-hidden="true">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
              <circle cx="11" cy="11" r="6.5" stroke="currentColor" strokeWidth="1.8" />
              <path d="m16 16 4 4" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
          <span className="sr-only">Cerca nel menu</span>
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Cerca pizza, ingrediente o piatto"
          />
        </label>
      </div>

      {noticeBanner && (
        <div className="border-b border-line bg-accent-soft">
          <p className="app-container py-3 text-sm text-accent">{noticeBanner}</p>
        </div>
      )}

      <div className="app-container menu-enter pb-10 pt-5">
        {visibleCategories.map((category) => (
          <section
            key={category.id}
            data-category-slug={category.slug}
            ref={(el) => {
              sectionRefs.current[category.slug] = el;
            }}
            aria-labelledby={`titolo-${category.slug}`}
            className="scroll-mt-36 pb-11"
          >
            <div className="mb-4">
              <h2
                id={`titolo-${category.slug}`}
                className="font-display text-2xl sm:text-3xl"
              >
                {category.emoji && (
                  <span aria-hidden="true" className="mr-2">
                    {category.emoji}
                  </span>
                )}
                {category.name}
              </h2>
              {category.description && (
                <p className="mt-1 text-sm text-muted">{category.description}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3">
              {category.products.map((product) => (
                <ProductCard
                  key={product.id}
                  product={product}
                  currency={currency}
                  onSelect={setSelected}
                />
              ))}
            </div>
          </section>
        ))}

        {visibleCategories.length === 0 && (
          <div className="py-14 text-center">
            <p className="text-lg font-semibold">Nessun piatto trovato</p>
            <p className="mt-1 text-sm text-muted">Prova con un altro nome o ingrediente.</p>
            <button type="button" onClick={() => setQuery("")} className="mt-5 rounded-full bg-brand px-5 py-2.5 font-semibold text-brand-contrast">
              Mostra tutto il menu
            </button>
          </div>
        )}
      </div>

      <ProductModal
        product={selected}
        currency={currency}
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        onConfirm={handleConfirm}
      />

      {/* Conferma temporanea dopo l'aggiunta al carrello */}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-24 z-50 flex justify-center px-4"
      >
        {confirmation && (
          <p className="rounded-full bg-ink px-5 py-3 text-sm font-medium text-white shadow-[var(--shadow-lift)]">
            {confirmation}
          </p>
        )}
      </div>
    </>
  );
}
