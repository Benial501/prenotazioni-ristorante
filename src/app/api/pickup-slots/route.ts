import { NextResponse } from "next/server";
import { getRestaurant, DEFAULT_RESTAURANT_SLUG } from "@/lib/restaurant";
import { getAvailablePickupDays } from "@/lib/orders";

/**
 * GET /api/pickup-slots?slug=casa-napoli
 *
 * Restituisce i giorni e gli orari di ritiro attualmente prenotabili.
 * Gli orari sono calcolati sul server: il browser non può inventarne
 * di nuovi, e comunque al momento dell'ordine vengono ricontrollati.
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const slug = searchParams.get("slug") || DEFAULT_RESTAURANT_SLUG;

  const restaurant = await getRestaurant(slug);
  if (!restaurant) {
    return NextResponse.json(
      { errors: ["Ristorante non trovato."] },
      { status: 404 },
    );
  }

  const days = await getAvailablePickupDays(restaurant.id);
  return NextResponse.json(
    { days },
    { headers: { "Cache-Control": "no-store" } },
  );
}
