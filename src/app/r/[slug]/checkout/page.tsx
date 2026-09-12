import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getRestaurant } from "@/lib/restaurant";
import { getAvailablePickupDays } from "@/lib/orders";
import { CheckoutForm } from "@/components/client/CheckoutForm";
import { getCurrentUser } from "@/lib/auth";
import { toCheckoutCustomer } from "@/lib/checkout-profile";

export const metadata: Metadata = { title: "Completa l'ordine" };

/** Gli orari devono essere sempre calcolati al momento della visita. */
export const dynamic = "force-dynamic";

export default async function CheckoutPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const restaurant = await getRestaurant(slug);
  if (!restaurant) notFound();

  const days = await getAvailablePickupDays(restaurant.id);
  const user = await getCurrentUser();
  const initialCustomer = toCheckoutCustomer(
    user?.role === "CUSTOMER"
      ? { firstName: user.firstName, lastName: user.lastName, phone: user.phone, email: user.email }
      : null,
  );

  return <CheckoutForm restaurant={restaurant} initialDays={days} initialCustomer={initialCustomer} />;
}
