import type { Metadata } from "next";
import { requireAdminPageRestaurant } from "@/lib/admin-auth";
import { toRestaurantView } from "@/lib/restaurant";
import { SettingsEditor } from "@/components/admin/SettingsEditor";

export const metadata: Metadata = { title: "Impostazioni — Area ristorante" };
export const dynamic = "force-dynamic";

export default async function AdminSettingsPage() {
  const record = await requireAdminPageRestaurant();
  const restaurant = toRestaurantView(record);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <header data-guide="impostazioni" className="mb-6">
        <h1 className="text-3xl">Impostazioni ristorante</h1>
        <p className="mt-1 text-muted">
          Dati, aspetto e messaggi del tuo sito. Le modifiche sono immediate.
        </p>
      </header>

      <SettingsEditor restaurant={restaurant} />
    </div>
  );
}
