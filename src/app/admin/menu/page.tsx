import type { Metadata } from "next";
import { requireAdminPageRestaurant } from "@/lib/admin-auth";
import { getMenu } from "@/lib/restaurant";
import { MenuEditor } from "@/components/admin/MenuEditor";

export const metadata: Metadata = { title: "Menu — Area ristorante" };
export const dynamic = "force-dynamic";

export default async function AdminMenuPage() {
  const record = await requireAdminPageRestaurant();
  // false = mostra anche categorie e prodotti nascosti ai clienti
  const categories = await getMenu(record.id, false);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <header data-guide="menu" className="mb-6">
        <h1 className="text-3xl">Menu e prodotti</h1>
        <p className="mt-1 text-muted">
          Ogni modifica è subito visibile ai clienti. Per far sparire
          temporaneamente un piatto finito, togli la spunta &laquo;Disponibile&raquo;.
        </p>
      </header>

      <MenuEditor categories={categories} currency={record.currency} />
    </div>
  );
}
