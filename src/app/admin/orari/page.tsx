import type { Metadata } from "next";
import { requireAdminPageRestaurant } from "@/lib/admin-auth";
import { toRestaurantView } from "@/lib/restaurant";
import { HoursEditor } from "@/components/admin/HoursEditor";

export const metadata: Metadata = { title: "Orari — Area ristorante" };
export const dynamic = "force-dynamic";

export default async function AdminHoursPage() {
  const record = await requireAdminPageRestaurant();
  const restaurant = toRestaurantView(record);

  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <header className="mb-6">
        <h1 className="text-3xl">Orari e ritiri</h1>
        <p className="mt-1 text-muted">
          Gli orari che il cliente può scegliere vengono calcolati da qui.
        </p>
      </header>

      <HoursEditor
        openingHours={restaurant.openingHours}
        pickup={{
          slotIntervalMinutes: restaurant.slotIntervalMinutes,
          preparationTimeMinutes: restaurant.preparationTimeMinutes,
          maxOrdersPerSlot: restaurant.maxOrdersPerSlot,
          maxDaysAhead: restaurant.maxDaysAhead,
        }}
      />
    </div>
  );
}
