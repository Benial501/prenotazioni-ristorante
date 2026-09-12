import type { Metadata } from "next";
import { requireAdminPageRestaurant } from "@/lib/admin-auth";
import { toRestaurantView } from "@/lib/restaurant";
import { listOrders, RESTAURANT_TIMEZONE } from "@/lib/orders";
import { getZonedNow } from "@/lib/datetime";
import { OrderBoard } from "@/components/admin/OrderBoard";

export const metadata: Metadata = { title: "Ordini — Area ristorante" };
export const dynamic = "force-dynamic";

export default async function AdminOrdersPage() {
  const record = await requireAdminPageRestaurant();
  const restaurant = toRestaurantView(record);

  const orders = await listOrders(
    record.id,
    { status: "ATTIVI" },
    restaurant.paymentMethods,
  );
  const today = getZonedNow(RESTAURANT_TIMEZONE).date;

  return (
    <div className="p-3 sm:p-5 lg:p-8">
      <header data-guide="ordini" className="mb-4 lg:mb-6">
        <h1 className="text-2xl lg:text-3xl">Ordini da preparare</h1>
        <p className="mt-1 text-sm text-muted lg:text-base">
          Controlla chi ha ordinato e l’orario. Conferma appena hai ricevuto l’ordine.
        </p>
      </header>

      <OrderBoard
        initialOrders={orders}
        currency={restaurant.currency}
        today={today}
      />
    </div>
  );
}
