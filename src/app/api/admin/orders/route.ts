import { NextResponse } from "next/server";
import { adminAccessStatus, requireAdminRestaurant } from "@/lib/admin-auth";
import { listOrders } from "@/lib/orders";
import { toRestaurantView } from "@/lib/restaurant";
import type { OrderStatus } from "@/types";

/**
 * GET /api/admin/orders?status=ATTIVI&date=2026-08-30
 *
 * Elenco ordini per l'area ristorante. La schermata degli ordini la
 * richiama ogni pochi secondi per mostrare i nuovi arrivi.
 */
export async function GET(request: Request) {
  try {
    return await listRestaurantOrders(request);
  } catch (error) {
    const status = adminAccessStatus(error);
    if (status) return NextResponse.json({ error: status === 401 ? "Accedi per continuare." : "Accesso non consentito." }, { status });
    throw error;
  }
}

async function listRestaurantOrders(request: Request) {
  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status") as OrderStatus | "ATTIVI" | null;
  const date = searchParams.get("date") ?? undefined;

  const record = await requireAdminRestaurant();
  const restaurant = toRestaurantView(record);

  const orders = await listOrders(
    record.id,
    { status: status ?? undefined, date },
    restaurant.paymentMethods,
  );

  return NextResponse.json(
    { orders },
    { headers: { "Cache-Control": "no-store" } },
  );
}
