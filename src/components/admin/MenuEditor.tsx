"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatPrice } from "@/lib/money";
import { Button } from "@/components/ui/Button";
import type { MenuCategory } from "@/types";
import { CategoryIcon, CATEGORY_ICON_OPTIONS, categoryIconType } from "@/components/ui/CategoryIcon";
import { ArrowUp, ArrowDown } from "lucide-react";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  GESTIONE DEL MENU
 *
 *  Categorie e prodotti in un'unica schermata. Tutto ciò che si fa qui
 *  è immediatamente visibile sul sito pubblico: nessuna pubblicazione,
 *  nessun passaggio in più.
 * ═══════════════════════════════════════════════════════════════════
 */
export function MenuEditor({
  categories,
  currency,
}: {
  categories: MenuCategory[];
  currency: string;
}) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryEmoji, setNewCategoryEmoji] = useState("utensils");
  const [editingCategory, setEditingCategory] = useState<string | null>(null);

  async function call(url: string, init: RequestInit) {
    setBusy(true);
    setError(null);
    try {
      const response = await fetch(url, {
        headers: { "Content-Type": "application/json" },
        ...init,
      });
      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(data.error ?? "Operazione non riuscita.");
        return false;
      }
      router.refresh();
      return true;
    } catch {
      setError("Connessione non riuscita.");
      return false;
    } finally {
      setBusy(false);
    }
  }

  async function addCategory(event: React.FormEvent) {
    event.preventDefault();
    if (!newCategoryName.trim()) return;
    const ok = await call("/api/admin/categories", {
      method: "POST",
      body: JSON.stringify({
        name: newCategoryName,
        emoji: newCategoryEmoji,
        description: "",
        active: true,
      }),
    });
    if (ok) {
      setNewCategoryName("");
      setNewCategoryEmoji("utensils");
    }
  }

  return (
    <div>
      {error && (
        <p
          role="alert"
          className="mb-4 rounded-xl border border-[#f1c9c9] bg-[#fdf2f2] px-4 py-3 font-medium text-[#b91c1c]"
        >
          {error}
        </p>
      )}

      {/* Nuova categoria */}
      <form
        onSubmit={addCategory}
        className="mb-6 flex flex-wrap items-end gap-3 rounded-2xl border border-line bg-surface p-4"
      >
        <div className="w-40">
          <label htmlFor="nuova-emoji" className="mb-1 block text-sm font-semibold">
            Icona
          </label>
          <select
            id="nuova-emoji"
            value={newCategoryEmoji}
            onChange={(e) => setNewCategoryEmoji(e.target.value)}
            className="h-11 w-full rounded-xl border border-line bg-surface px-3 text-sm"
          >{CATEGORY_ICON_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
        </div>
        <div className="min-w-[200px] flex-1">
          <label htmlFor="nuova-categoria" className="mb-1 block text-sm font-semibold">
            Nuova categoria
          </label>
          <input
            id="nuova-categoria"
            value={newCategoryName}
            onChange={(e) => setNewCategoryName(e.target.value)}
            placeholder="Es. Antipasti"
            className="h-11 w-full rounded-xl border border-line px-3.5"
          />
        </div>
        <Button type="submit" disabled={busy || !newCategoryName.trim()}>
          Aggiungi categoria
        </Button>
      </form>

      {/* Elenco categorie */}
      <div className="space-y-4">
        {categories.map((category, index) => (
          <section
            key={category.id}
            className="overflow-hidden rounded-2xl border border-line bg-surface"
          >
            <header className="flex flex-wrap items-center gap-3 border-b border-line bg-canvas px-4 py-3">
              {editingCategory === category.id ? (
                <CategoryNameForm
                  category={category}
                  busy={busy}
                  onCancel={() => setEditingCategory(null)}
                  onSave={async (values) => {
                    const ok = await call(`/api/admin/categories/${category.id}`, {
                      method: "PATCH",
                      body: JSON.stringify(values),
                    });
                    if (ok) setEditingCategory(null);
                  }}
                />
              ) : (
                <>
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-brand-soft text-brand">
                    <CategoryIcon value={category.emoji} name={category.name} size={22} />
                  </span>
                  <h2 className="font-display text-xl font-semibold">
                    {category.name}
                  </h2>
                  <span className="text-sm text-muted">
                    {category.products.length}{" "}
                    {category.products.length === 1 ? "prodotto" : "prodotti"}
                  </span>
                  {!category.active && (
                    <span className="rounded-full bg-canvas-deep px-2.5 py-0.5 text-xs font-semibold text-muted">
                      Nascosta ai clienti
                    </span>
                  )}

                  <div className="ml-auto flex flex-wrap items-center gap-1">
                    <IconButton
                      label="Sposta su"
                      disabled={busy || index === 0}
                      onClick={() =>
                        call(`/api/admin/categories/${category.id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ move: "up" }),
                        })
                      }
                    >
                      <ArrowUp size={18} aria-hidden="true" />
                    </IconButton>
                    <IconButton
                      label="Sposta giù"
                      disabled={busy || index === categories.length - 1}
                      onClick={() =>
                        call(`/api/admin/categories/${category.id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ move: "down" }),
                        })
                      }
                    >
                      <ArrowDown size={18} aria-hidden="true" />
                    </IconButton>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => setEditingCategory(category.id)}
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-brand hover:bg-brand-softer"
                    >
                      Rinomina
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        call(`/api/admin/categories/${category.id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ active: !category.active }),
                        })
                      }
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-muted hover:bg-canvas-deep"
                    >
                      {category.active ? "Nascondi" : "Mostra"}
                    </button>
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Eliminare la categoria "${category.name}" e i suoi ${category.products.length} prodotti? L'operazione non si può annullare.`,
                          )
                        ) {
                          call(`/api/admin/categories/${category.id}`, {
                            method: "DELETE",
                          });
                        }
                      }}
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-[#b91c1c] hover:bg-[#fdf2f2]"
                    >
                      Elimina
                    </button>
                  </div>
                </>
              )}
            </header>

            {/* Prodotti della categoria */}
            <ul className="divide-y divide-[var(--color-line)]">
              {category.products.map((product, productIndex) => (
                <li
                  key={product.id}
                  className="flex flex-wrap items-center gap-3 px-4 py-3"
                >
                  <div className="min-w-0 flex-1">
                    <p className="font-semibold">
                      {product.name}
                      {product.badge && (
                        <span className="ml-2 rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand">
                          {product.badge}
                        </span>
                      )}
                    </p>
                    <p className="truncate text-sm text-muted">
                      {product.description || "Nessuna descrizione"}
                    </p>
                    {product.optionGroups.length > 0 && (
                      <p className="mt-0.5 text-xs text-faint">
                        {product.optionGroups.length}{" "}
                        {product.optionGroups.length === 1
                          ? "gruppo di opzioni"
                          : "gruppi di opzioni"}{" "}
                        ({product.optionGroups.map((g) => g.name).join(", ")})
                      </p>
                    )}
                  </div>

                  <span className="w-24 text-right font-semibold tabular-nums">
                    {formatPrice(product.basePrice, currency)}
                  </span>

                  <label className="flex cursor-pointer items-center gap-2 text-sm">
                    <input
                      type="checkbox"
                      checked={product.available}
                      disabled={busy}
                      onChange={(e) =>
                        call(`/api/admin/products/${product.id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ available: e.target.checked }),
                        })
                      }
                      className="h-5 w-5 accent-[var(--brand)]"
                    />
                    <span className={product.available ? "" : "text-muted"}>
                      {product.available ? "Disponibile" : "Esaurito"}
                    </span>
                  </label>

                  <div className="flex items-center gap-1">
                    <IconButton
                      label="Sposta su"
                      disabled={busy || productIndex === 0}
                      onClick={() =>
                        call(`/api/admin/products/${product.id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ move: "up" }),
                        })
                      }
                    >
                      ↑
                    </IconButton>
                    <IconButton
                      label="Sposta giù"
                      disabled={busy || productIndex === category.products.length - 1}
                      onClick={() =>
                        call(`/api/admin/products/${product.id}`, {
                          method: "PATCH",
                          body: JSON.stringify({ move: "down" }),
                        })
                      }
                    >
                      ↓
                    </IconButton>
                    <Link
                      href={`/admin/prodotti/${product.id}`}
                      className="rounded-lg px-3 py-2 text-sm font-semibold text-brand hover:bg-brand-softer"
                    >
                      Modifica
                    </Link>
                  </div>
                </li>
              ))}

              <li className="px-4 py-3">
                <Link
                  href={`/admin/prodotti/nuovo?categoria=${category.id}`}
                  className="inline-flex h-10 items-center rounded-xl border border-dashed border-line px-4 text-sm font-semibold text-muted hover:bg-canvas"
                >
                  + Aggiungi un prodotto a {category.name}
                </Link>
              </li>
            </ul>
          </section>
        ))}
      </div>
    </div>
  );
}

/* ── Componenti di supporto ─────────────────────────────────────── */

function IconButton({
  children,
  label,
  disabled,
  onClick,
}: {
  children: React.ReactNode;
  label: string;
  disabled?: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className="flex h-9 w-9 items-center justify-center rounded-lg border border-line bg-surface text-ink hover:bg-canvas-deep disabled:opacity-30"
    >
      {children}
    </button>
  );
}

function CategoryNameForm({
  category,
  busy,
  onSave,
  onCancel,
}: {
  category: MenuCategory;
  busy: boolean;
  onSave: (values: { name: string; emoji: string; description: string }) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(category.name);
  const [emoji, setEmoji] = useState(categoryIconType(category.emoji, category.name));
  const [description, setDescription] = useState(category.description);

  return (
    <div className="flex w-full flex-wrap items-end gap-2">
      <select
        value={emoji}
        onChange={(e) => setEmoji(e.target.value as typeof emoji)}
        aria-label="Icona della categoria"
        className="h-10 w-36 rounded-xl border border-line bg-surface px-2 text-sm"
      >{CATEGORY_ICON_OPTIONS.map((option) => <option key={option.value} value={option.value}>{option.label}</option>)}</select>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        aria-label="Nome della categoria"
        className="h-10 min-w-[160px] flex-1 rounded-xl border border-line px-3"
      />
      <input
        value={description}
        onChange={(e) => setDescription(e.target.value)}
        aria-label="Descrizione della categoria"
        placeholder="Descrizione (facoltativa)"
        className="h-10 min-w-[200px] flex-1 rounded-xl border border-line px-3 text-sm"
      />
      <Button
        size="sm"
        disabled={busy || !name.trim()}
        onClick={() => onSave({ name, emoji, description })}
      >
        Salva
      </Button>
      <Button size="sm" variant="secondary" onClick={onCancel}>
        Annulla
      </Button>
    </div>
  );
}
