import { notFound } from "next/navigation";
import { getMenu, getRestaurant } from "@/lib/restaurant";
import { MenuBrowser } from "@/components/client/MenuBrowser";

/** Pagina del menu: navigazione per categorie e scelta dei prodotti. */
export default async function MenuPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const restaurant = await getRestaurant(slug);
  if (!restaurant) notFound();

  const categories = await getMenu(restaurant.id, true);

  return (
    <MenuBrowser
      categories={categories}
      currency={restaurant.currency}
      noticeBanner={restaurant.messages.noticeBanner}
    />
  );
}
