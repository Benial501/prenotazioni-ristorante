import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getRestaurant } from "@/lib/restaurant";
import { getOrderByNumber, RESTAURANT_TIMEZONE } from "@/lib/orders";
import { getZonedNow } from "@/lib/datetime";
import { OrderConfirmation } from "@/components/client/OrderConfirmation";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ numero: string }>;
}): Promise<Metadata> {
  const { numero } = await params;
  return { title: `Ordine #${numero} confermato` };
}

/**
 * PAGINA DI CONFERMA
 *
 * NOTA per la versione PRO: l'ordine è raggiungibile conoscendo il suo
 * numero. Per la BETA va bene; in produzione conviene aggiungere un
 * codice casuale all'indirizzo (es. /ordine/1042-a7f3c9) in modo che
 * nessuno possa vedere gli ordini altrui indovinando il numero.
 */
export default async function OrderPage({
  params,
}: {
  params: Promise<{ slug: string; numero: string }>;
}) {
  const { slug, numero } = await params;
  const orderNumber = Number.parseInt(numero, 10);
  if (Number.isNaN(orderNumber)) notFound();

  const restaurant = await getRestaurant(slug);
  if (!restaurant) notFound();

  const order = await getOrderByNumber(
    restaurant.id,
    orderNumber,
    restaurant.paymentMethods,
  );
  if (!order) notFound();

  const today = getZonedNow(RESTAURANT_TIMEZONE).date;

  return (
    <OrderConfirmation order={order} restaurant={restaurant} today={today} />
  );
}
