import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { requireAdminPageRestaurant } from "@/lib/admin-auth";
import { getMenu } from "@/lib/restaurant";
import { ProductEditor } from "@/components/admin/ProductEditor";

export const metadata: Metadata = { title: "Prodotto — Area ristorante" };
export const dynamic = "force-dynamic";

/**
 * Scheda prodotto.
 * L'indirizzo /admin/prodotti/nuovo apre il modulo di creazione,
 * /admin/prodotti/<id> apre quello di modifica.
 */
export default async function ProductEditorPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ categoria?: string }>;
}) {
  const { id } = await params;
  const { categoria } = await searchParams;

  const record = await requireAdminPageRestaurant();
  const categories = await getMenu(record.id, false);

  const isNew = id === "nuovo";
  const product = isNew
    ? null
    : (categories.flatMap((c) => c.products).find((p) => p.id === id) ?? null);

  if (!isNew && !product) notFound();

  if (categories.length === 0) {
    return (
      <div className="p-6 lg:p-8">
        <h1 className="text-3xl">Prima serve una categoria</h1>
        <p className="mt-2 text-muted">
          I prodotti vanno dentro una categoria (Pizze, Fritti, Bevande...).
          Creane una e poi torna qui.
        </p>
        <Link
          href="/admin/menu"
          className="mt-5 inline-flex h-12 items-center rounded-xl bg-brand px-6 font-semibold text-brand-contrast"
        >
          Vai al menu
        </Link>
      </div>
    );
  }

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <header className="mb-6">
        <Link
          href="/admin/menu"
          className="text-sm font-semibold text-brand hover:underline"
        >
          ← Torna al menu
        </Link>
        <h1 className="mt-2 text-3xl">
          {isNew ? "Nuovo prodotto" : product!.name}
        </h1>
      </header>

      <ProductEditor
        product={product}
        categories={categories}
        defaultCategoryId={categoria}
      />
    </div>
  );
}
