import type { Metadata } from "next";
import { requireAdminPageRestaurant } from "@/lib/admin-auth";
import { buildThemeStyle } from "@/lib/theme";
import { AdminSidebar } from "@/components/admin/AdminSidebar";

export const metadata: Metadata = { title: "Area ristorante" };
export const dynamic = "force-dynamic";

/**
 * Struttura dell'AREA RISTORANTE.
 *
 * MULTI-RISTORANTE: oggi `requireAdminRestaurant()` restituisce sempre
 * il ristorante indicato nel file .env. Quando aggiungerai gli account,
 * basterà che quella funzione restituisca il ristorante dell'utente
 * collegato: le pagine qui dentro non cambiano.
 */
export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const restaurant = await requireAdminPageRestaurant();

  return (
    <div
      style={buildThemeStyle(restaurant.primaryColor, restaurant.secondaryColor)}
      className="print-page min-h-dvh bg-canvas lg:flex"
    >
      <AdminSidebar
        restaurantName={restaurant.name}
        restaurantSlug={restaurant.slug}
      />
      <main className="print-page min-w-0 flex-1 pb-[calc(4rem+env(safe-area-inset-bottom))] lg:pb-0">{children}</main>
    </div>
  );
}
