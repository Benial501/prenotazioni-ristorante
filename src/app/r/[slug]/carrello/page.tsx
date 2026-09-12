import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getMenu, getRestaurant } from "@/lib/restaurant";
import { CartView } from "@/components/client/CartView";

export const metadata: Metadata = { title: "Carrello" };

export default async function CartPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const restaurant = await getRestaurant(slug);
  if (!restaurant) notFound();

  // Serve l'elenco dei prodotti per poter riaprire la finestra di
  // personalizzazione quando il cliente preme "Modifica".
  const categories = await getMenu(restaurant.id, true);
  const products = categories.flatMap((c) => c.products);

  return <CartView restaurant={restaurant} products={products} />;
}
