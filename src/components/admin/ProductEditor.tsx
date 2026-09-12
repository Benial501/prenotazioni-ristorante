"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import type { MenuCategory, MenuProduct, OptionGroupType } from "@/types";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  SCHEDA PRODOTTO
 *
 *  Da qui il ristoratore crea o modifica un piatto con tutte le sue
 *  opzioni, senza toccare il codice.
 *
 *  I quattro tipi di opzione, spiegati con parole semplici:
 *   • Formato / variante  → una sola scelta obbligatoria (Normale/Familiare)
 *   • Scelta              → una o più scelte, decidi tu quante
 *   • Da togliere         → ingredienti che il cliente può eliminare
 *   • Extra               → aggiunte a pagamento
 * ═══════════════════════════════════════════════════════════════════
 */

type OptionDraft = {
  name: string;
  price: string; // in euro, come lo scrive il ristoratore
  isDefault: boolean;
  available: boolean;
};

type GroupDraft = {
  name: string;
  helpText: string;
  type: OptionGroupType;
  required: boolean;
  minSelect: number;
  maxSelect: number;
  options: OptionDraft[];
};

const TYPE_LABELS: Record<OptionGroupType, string> = {
  VARIANT: "Formato / variante (una sola scelta, obbligatoria)",
  CHOICE: "Scelta (decidi tu quante opzioni)",
  REMOVAL: "Ingredienti da togliere",
  EXTRA: "Extra a pagamento",
};

/** Immagini pronte all'uso incluse nel progetto. */
const IMAGES = [
  { value: "/images/products/pizza.svg", label: "Pizza" },
  { value: "/images/products/pizza-speciale.svg", label: "Pizza speciale" },
  { value: "/images/products/fritti.svg", label: "Fritti" },
  { value: "/images/products/panino.svg", label: "Panino" },
  { value: "/images/products/pasta.svg", label: "Pasta" },
  { value: "/images/products/insalata.svg", label: "Insalata" },
  { value: "/images/products/dolce.svg", label: "Dolce" },
  { value: "/images/products/bevanda.svg", label: "Bevanda" },
];

const centsToInput = (cents: number) => (cents / 100).toFixed(2).replace(".", ",");

export function ProductEditor({
  product,
  categories,
  defaultCategoryId,
}: {
  /** null quando si sta creando un nuovo prodotto */
  product: MenuProduct | null;
  categories: MenuCategory[];
  defaultCategoryId?: string;
}) {
  const router = useRouter();
  const isNew = product === null;

  const [name, setName] = useState(product?.name ?? "");
  const [description, setDescription] = useState(product?.description ?? "");
  const [price, setPrice] = useState(
    product ? centsToInput(product.basePrice) : "",
  );
  const [categoryId, setCategoryId] = useState(
    product?.categoryId ?? defaultCategoryId ?? categories[0]?.id ?? "",
  );
  const [imageUrl, setImageUrl] = useState(
    product?.imageUrl ?? IMAGES[0].value,
  );
  const [imageMode, setImageMode] = useState<"icon" | "photo">(
    product?.imageUrl && !IMAGES.some((image) => image.value === product.imageUrl)
      ? "photo"
      : "icon",
  );
  const [uploadingPhoto, setUploadingPhoto] = useState(false);
  const [badge, setBadge] = useState(product?.badge ?? "");
  const [allergens, setAllergens] = useState(product?.allergens ?? "");
  const [available, setAvailable] = useState(product?.available ?? true);
  const [minQuantity, setMinQuantity] = useState(product?.minQuantity ?? 1);
  const [maxQuantity, setMaxQuantity] = useState(product?.maxQuantity ?? 20);

  const [groups, setGroups] = useState<GroupDraft[]>(
    product?.optionGroups.map((group) => ({
      name: group.name,
      helpText: group.helpText,
      type: group.type,
      required: group.required,
      minSelect: group.minSelect,
      maxSelect: group.maxSelect,
      options: group.options.map((option) => ({
        name: option.name,
        price: centsToInput(option.priceDelta),
        isDefault: option.isDefault,
        available: option.available,
      })),
    })) ?? [],
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function uploadPhoto(file: File | undefined) {
    if (!file) return;
    setError(null);
    setUploadingPhoto(true);
    try {
      const formData = new FormData();
      formData.set("photo", file);
      const response = await fetch("/api/admin/product-photo", {
        method: "POST",
        body: formData,
      });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error ?? "Caricamento della fotografia non riuscito.");
        return;
      }
      setImageUrl(data.imageUrl);
      setImageMode("photo");
    } catch {
      setError("Connessione non riuscita durante il caricamento della fotografia.");
    } finally {
      setUploadingPhoto(false);
    }
  }

  function updateGroup(index: number, patch: Partial<GroupDraft>) {
    setGroups((current) =>
      current.map((g, i) => (i === index ? { ...g, ...patch } : g)),
    );
  }

  function updateOption(
    groupIndex: number,
    optionIndex: number,
    patch: Partial<OptionDraft>,
  ) {
    setGroups((current) =>
      current.map((g, i) =>
        i !== groupIndex
          ? g
          : {
              ...g,
              options: g.options.map((o, j) =>
                j === optionIndex ? { ...o, ...patch } : o,
              ),
            },
      ),
    );
  }

  function addGroup(type: OptionGroupType) {
    const presets: Record<OptionGroupType, Partial<GroupDraft>> = {
      VARIANT: { name: "Formato", required: true, minSelect: 1, maxSelect: 1 },
      CHOICE: { name: "Scelta", required: false, minSelect: 0, maxSelect: 1 },
      REMOVAL: {
        name: "Ingredienti da togliere",
        helpText: "Seleziona quello che NON vuoi",
        maxSelect: 0,
      },
      EXTRA: {
        name: "Aggiungi extra",
        helpText: "Facoltativo",
        maxSelect: 0,
      },
    };

    setGroups((current) => [
      ...current,
      {
        name: "",
        helpText: "",
        type,
        required: false,
        minSelect: 0,
        maxSelect: 0,
        options: [{ name: "", price: "0,00", isDefault: false, available: true }],
        ...presets[type],
      } as GroupDraft,
    ]);
  }

  async function save(event: React.FormEvent) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) return setError("Il nome del prodotto è obbligatorio.");
    if (!price.trim()) return setError("Inserisci il prezzo base.");
    if (!categoryId) return setError("Scegli una categoria.");

    for (const group of groups) {
      if (!group.name.trim()) {
        return setError("Ogni gruppo di opzioni deve avere un nome.");
      }
      if (group.options.some((o) => !o.name.trim())) {
        return setError(`Completa i nomi delle opzioni in "${group.name}".`);
      }
    }

    const payload = {
      name: name.trim(),
      description: description.trim(),
      price,
      categoryId,
      imageUrl,
      badge: badge.trim(),
      allergens: allergens.trim(),
      available,
      minQuantity,
      maxQuantity,
      optionGroups: groups.map((group) => ({
        name: group.name.trim(),
        helpText: group.helpText.trim(),
        type: group.type,
        required: group.required,
        minSelect: group.minSelect,
        maxSelect: group.maxSelect,
        options: group.options.map((option) => ({
          name: option.name.trim(),
          price: option.price,
          isDefault: option.isDefault,
          available: option.available,
        })),
      })),
    };

    setSaving(true);
    try {
      const response = await fetch(
        isNew ? "/api/admin/products" : `/api/admin/products/${product.id}`,
        {
          method: isNew ? "POST" : "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        },
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        setError(data.error ?? "Salvataggio non riuscito.");
        return;
      }

      router.push("/admin/menu");
      router.refresh();
    } catch {
      setError("Connessione non riuscita.");
    } finally {
      setSaving(false);
    }
  }

  async function remove() {
    if (!product) return;
    if (
      !window.confirm(
        `Eliminare definitivamente "${product.name}"? L'operazione non si può annullare.`,
      )
    ) {
      return;
    }
    await fetch(`/api/admin/products/${product.id}`, { method: "DELETE" });
    router.push("/admin/menu");
    router.refresh();
  }

  const inputClass =
    "h-11 w-full rounded-xl border border-line bg-surface px-3.5 text-[15px]";
  const labelClass = "mb-1 block text-sm font-semibold";

  return (
    <form onSubmit={save} className="max-w-4xl pb-24">
      {error && (
        <p
          role="alert"
          className="mb-5 rounded-xl border border-[#f1c9c9] bg-[#fdf2f2] px-4 py-3 font-medium text-[#b91c1c]"
        >
          {error}
        </p>
      )}

      {/* ── Dati principali ─────────────────────────────────────── */}
      <section className="rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-xl">Informazioni principali</h2>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2">
            <label htmlFor="p-nome" className={labelClass}>
              Nome del prodotto
            </label>
            <input
              id="p-nome"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Es. Margherita"
              className={inputClass}
              required
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="p-descrizione" className={labelClass}>
              Descrizione
            </label>
            <textarea
              id="p-descrizione"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={2}
              placeholder="Es. Pomodoro, mozzarella, basilico"
              className="w-full rounded-xl border border-line bg-surface px-3.5 py-3 text-[15px]"
            />
          </div>

          <div>
            <label htmlFor="p-prezzo" className={labelClass}>
              Prezzo base (€)
            </label>
            <input
              id="p-prezzo"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              inputMode="decimal"
              placeholder="8,00"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label htmlFor="p-categoria" className={labelClass}>
              Categoria
            </label>
            <select
              id="p-categoria"
              value={categoryId}
              onChange={(e) => setCategoryId(e.target.value)}
              className={inputClass}
            >
              {categories.map((category) => (
                <option key={category.id} value={category.id}>
                  {category.name}
                </option>
              ))}
            </select>
          </div>

          <div className="sm:col-span-2">
            <span className={labelClass}>Immagine del prodotto</span>
            <div className="grid gap-4 rounded-2xl border border-line bg-canvas p-3 sm:grid-cols-[minmax(0,1fr)_160px] sm:p-4">
              <div>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setImageMode("icon");
                      if (!IMAGES.some((image) => image.value === imageUrl)) setImageUrl(IMAGES[0].value);
                    }}
                    className={`min-h-12 rounded-xl border px-3 text-sm font-semibold ${imageMode === "icon" ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface"}`}
                  >
                    Usa icona
                  </button>
                  <label className={`flex min-h-12 cursor-pointer items-center justify-center rounded-xl border px-3 text-center text-sm font-semibold ${imageMode === "photo" ? "border-brand bg-brand-soft text-brand" : "border-line bg-surface"} ${uploadingPhoto ? "pointer-events-none opacity-60" : ""}`}>
                    {uploadingPhoto ? "Caricamento…" : imageMode === "photo" ? "Cambia foto" : "Carica foto"}
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={uploadingPhoto}
                      onChange={(event) => void uploadPhoto(event.target.files?.[0])}
                    />
                  </label>
                </div>

                {imageMode === "icon" ? (
                  <div className="mt-3">
                    <label htmlFor="p-immagine" className="mb-1 block text-xs font-semibold text-muted">
                      Scegli l’icona
                    </label>
                    <select
                      id="p-immagine"
                      value={imageUrl}
                      onChange={(event) => setImageUrl(event.target.value)}
                      className={inputClass}
                    >
                      {IMAGES.map((image) => (
                        <option key={image.value} value={image.value}>{image.label}</option>
                      ))}
                    </select>
                  </div>
                ) : (
                  <p className="mt-3 text-xs leading-relaxed text-muted">
                    JPG, PNG o WebP, massimo 4 MB. Sul telefono puoi scegliere la fotocamera o la galleria.
                  </p>
                )}
              </div>

              <div className="relative aspect-square overflow-hidden rounded-xl border border-line bg-surface">
                {imageUrl ? (
                  <img src={imageUrl} alt="Anteprima del prodotto" className="h-full w-full object-cover" />
                ) : (
                  <span className="flex h-full items-center justify-center px-3 text-center text-xs text-muted">Nessuna immagine</span>
                )}
              </div>
            </div>
          </div>

          <div>
            <label htmlFor="p-badge" className={labelClass}>
              Etichetta (facoltativa)
            </label>
            <input
              id="p-badge"
              value={badge}
              onChange={(e) => setBadge(e.target.value)}
              placeholder="Es. Novità, Piccante"
              className={inputClass}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="p-allergeni" className={labelClass}>
              Allergeni (facoltativo)
            </label>
            <input
              id="p-allergeni"
              value={allergens}
              onChange={(e) => setAllergens(e.target.value)}
              placeholder="Es. Glutine, latte"
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="p-min" className={labelClass}>
              Quantità minima
            </label>
            <input
              id="p-min"
              type="number"
              min={1}
              max={50}
              value={minQuantity}
              onChange={(e) => setMinQuantity(Number(e.target.value))}
              className={inputClass}
            />
          </div>

          <div>
            <label htmlFor="p-max" className={labelClass}>
              Quantità massima
            </label>
            <input
              id="p-max"
              type="number"
              min={1}
              max={99}
              value={maxQuantity}
              onChange={(e) => setMaxQuantity(Number(e.target.value))}
              className={inputClass}
            />
          </div>

          <label className="flex items-center gap-3 sm:col-span-2">
            <input
              type="checkbox"
              checked={available}
              onChange={(e) => setAvailable(e.target.checked)}
              className="h-5 w-5 accent-[var(--brand)]"
            />
            <span className="font-semibold">
              Disponibile
              <span className="ml-2 font-normal text-muted">
                (togli la spunta quando il prodotto è finito)
              </span>
            </span>
          </label>
        </div>
      </section>

      {/* ── Opzioni ─────────────────────────────────────────────── */}
      <section className="mt-5 rounded-2xl border border-line bg-surface p-5">
        <h2 className="font-display text-xl">Opzioni del prodotto</h2>
        <p className="mt-1 text-sm text-muted">
          Sono le scelte che il cliente vede quando apre il prodotto: formato,
          ingredienti da togliere, aggiunte a pagamento.
        </p>

        <div className="mt-5 space-y-5">
          {groups.map((group, groupIndex) => (
            <fieldset
              key={groupIndex}
              className="rounded-2xl border border-line bg-canvas p-4"
            >
              <div className="mb-3 flex flex-wrap items-center gap-2">
                <input
                  value={group.name}
                  onChange={(e) => updateGroup(groupIndex, { name: e.target.value })}
                  aria-label="Nome del gruppo di opzioni"
                  placeholder="Nome del gruppo"
                  className="h-10 min-w-[180px] flex-1 rounded-xl border border-line bg-surface px-3 font-semibold"
                />
                <select
                  value={group.type}
                  onChange={(e) =>
                    updateGroup(groupIndex, {
                      type: e.target.value as OptionGroupType,
                    })
                  }
                  aria-label="Tipo di opzione"
                  className="h-10 rounded-xl border border-line bg-surface px-3 text-sm"
                >
                  {(Object.keys(TYPE_LABELS) as OptionGroupType[]).map((type) => (
                    <option key={type} value={type}>
                      {TYPE_LABELS[type]}
                    </option>
                  ))}
                </select>
                <button
                  type="button"
                  onClick={() =>
                    setGroups((current) =>
                      current.filter((_, i) => i !== groupIndex),
                    )
                  }
                  className="rounded-lg px-3 py-2 text-sm font-semibold text-[#b91c1c] hover:bg-[#fdf2f2]"
                >
                  Elimina gruppo
                </button>
              </div>

              <input
                value={group.helpText}
                onChange={(e) =>
                  updateGroup(groupIndex, { helpText: e.target.value })
                }
                aria-label="Testo di aiuto"
                placeholder="Testo di aiuto mostrato al cliente (facoltativo)"
                className="mb-3 h-10 w-full rounded-xl border border-line bg-surface px-3 text-sm"
              />

              {group.type !== "VARIANT" && (
                <div className="mb-3 flex flex-wrap items-center gap-4 text-sm">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={group.required}
                      onChange={(e) =>
                        updateGroup(groupIndex, { required: e.target.checked })
                      }
                      className="h-4 w-4 accent-[var(--brand)]"
                    />
                    Obbligatorio
                  </label>
                  <label className="flex items-center gap-2">
                    Minimo scelte
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={group.minSelect}
                      onChange={(e) =>
                        updateGroup(groupIndex, {
                          minSelect: Number(e.target.value),
                        })
                      }
                      className="h-9 w-16 rounded-lg border border-line bg-surface px-2"
                    />
                  </label>
                  <label className="flex items-center gap-2">
                    Massimo scelte
                    <input
                      type="number"
                      min={0}
                      max={20}
                      value={group.maxSelect}
                      onChange={(e) =>
                        updateGroup(groupIndex, {
                          maxSelect: Number(e.target.value),
                        })
                      }
                      className="h-9 w-16 rounded-lg border border-line bg-surface px-2"
                    />
                    <span className="text-xs text-faint">(0 = nessun limite)</span>
                  </label>
                </div>
              )}

              {/* Opzioni del gruppo */}
              <ul className="space-y-2">
                {group.options.map((option, optionIndex) => (
                  <li key={optionIndex} className="flex flex-wrap items-center gap-2">
                    <input
                      value={option.name}
                      onChange={(e) =>
                        updateOption(groupIndex, optionIndex, {
                          name: e.target.value,
                        })
                      }
                      aria-label="Nome dell'opzione"
                      placeholder={
                        group.type === "REMOVAL" ? "Es. Basilico" : "Es. Burrata"
                      }
                      className="h-10 min-w-[160px] flex-1 rounded-xl border border-line bg-surface px-3"
                    />
                    <div className="flex items-center gap-1.5">
                      <input
                        value={option.price}
                        onChange={(e) =>
                          updateOption(groupIndex, optionIndex, {
                            price: e.target.value,
                          })
                        }
                        aria-label="Sovrapprezzo in euro"
                        inputMode="decimal"
                        placeholder="0,00"
                        className="h-10 w-24 rounded-xl border border-line bg-surface px-3 text-right"
                      />
                      <span className="text-sm text-muted">€</span>
                    </div>
                    <label
                      className="flex items-center gap-1.5 text-sm"
                      title="Preselezionata quando il cliente apre il prodotto"
                    >
                      <input
                        type="checkbox"
                        checked={option.isDefault}
                        onChange={(e) =>
                          updateOption(groupIndex, optionIndex, {
                            isDefault: e.target.checked,
                          })
                        }
                        className="h-4 w-4 accent-[var(--brand)]"
                      />
                      Predefinita
                    </label>
                    <button
                      type="button"
                      onClick={() =>
                        setGroups((current) =>
                          current.map((g, i) =>
                            i !== groupIndex
                              ? g
                              : {
                                  ...g,
                                  options: g.options.filter(
                                    (_, j) => j !== optionIndex,
                                  ),
                                },
                          ),
                        )
                      }
                      aria-label="Elimina opzione"
                      className="flex h-10 w-10 items-center justify-center rounded-lg text-muted hover:bg-[#fdf2f2] hover:text-[#b91c1c]"
                    >
                      ×
                    </button>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                onClick={() =>
                  setGroups((current) =>
                    current.map((g, i) =>
                      i !== groupIndex
                        ? g
                        : {
                            ...g,
                            options: [
                              ...g.options,
                              {
                                name: "",
                                price: "0,00",
                                isDefault: false,
                                available: true,
                              },
                            ],
                          },
                    ),
                  )
                }
                className="mt-3 h-10 rounded-xl border border-dashed border-line px-4 text-sm font-semibold text-muted hover:bg-surface"
              >
                + Aggiungi un&apos;opzione
              </button>
            </fieldset>
          ))}
        </div>

        <div className="mt-5 flex flex-wrap gap-2">
          {(Object.keys(TYPE_LABELS) as OptionGroupType[]).map((type) => (
            <Button
              key={type}
              type="button"
              variant="secondary"
              size="sm"
              onClick={() => addGroup(type)}
            >
              + {type === "VARIANT" ? "Formato" : type === "CHOICE" ? "Scelta" : type === "REMOVAL" ? "Da togliere" : "Extra"}
            </Button>
          ))}
        </div>
      </section>

      {/* ── Barra di salvataggio ────────────────────────────────── */}
      <div className="sticky bottom-[calc(4rem+env(safe-area-inset-bottom))] mt-5 flex flex-wrap items-center gap-3 border-t border-line bg-canvas/95 py-4 backdrop-blur lg:bottom-0">
        <Button type="submit" size="lg" disabled={saving}>
          {saving ? "Salvataggio…" : isNew ? "Crea prodotto" : "Salva modifiche"}
        </Button>
        <Link
          href="/admin/menu"
          className="flex h-14 items-center rounded-xl border border-line bg-surface px-6 font-semibold"
        >
          Annulla
        </Link>
        {!isNew && (
          <Button
            type="button"
            variant="danger"
            size="lg"
            className="ml-auto"
            onClick={remove}
          >
            Elimina prodotto
          </Button>
        )}
      </div>
    </form>
  );
}
