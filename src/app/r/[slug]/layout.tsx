import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getRestaurant } from "@/lib/restaurant";
import { buildThemeStyle } from "@/lib/theme";
import { CartProvider } from "@/lib/cart-context";
import { SiteHeader } from "@/components/client/SiteHeader";
import { CartBar } from "@/components/client/CartBar";
import { SiteFooter } from "@/components/client/SiteFooter";
import { AppBottomNav } from "@/components/client/AppBottomNav";
import { getCurrentUser } from "@/lib/auth";

/**
 * Struttura del SITO CLIENTE.
 *
 * MULTI-RISTORANTE: l'indirizzo contiene già lo slug (/r/casa-napoli),
 * quindi aggiungere un secondo ristorante significa solo aggiungere una
 * riga nel database. Nessuna modifica al codice.
 */

type Props = {
  children: React.ReactNode;
  params: Promise<{ slug: string }>;
};

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const restaurant = await getRestaurant(slug);
  if (!restaurant) return { title: "Ristorante non trovato" };

  return {
    title: `${restaurant.name} — Ordina da asporto`,
    description: restaurant.description,
  };
}

export default async function RestaurantLayout({ children, params }: Props) {
  const { slug } = await params;
  const restaurant = await getRestaurant(slug);
  const user = await getCurrentUser();

  if (!restaurant) notFound();

  return (
    // I colori del ristorante vengono applicati qui come variabili CSS
    // e valgono per tutto ciò che sta dentro.
    <div
      style={buildThemeStyle(restaurant.primaryColor, restaurant.secondaryColor)}
      className="flex min-h-dvh flex-col bg-canvas"
    >
      <CartProvider restaurantSlug={restaurant.slug}>
        <SiteHeader restaurant={restaurant} account={user ? { role: user.role as "CUSTOMER" | "RESTAURANT", firstName: user.firstName } : null} />
        <main className="flex-1 pb-20 md:pb-0">{children}</main>
        <CartBar slug={restaurant.slug} currency={restaurant.currency} />
        <SiteFooter restaurant={restaurant} />
        <AppBottomNav slug={restaurant.slug} account={user ? { role: user.role as "CUSTOMER" | "RESTAURANT", firstName: user.firstName } : null} />
      </CartProvider>
    </div>
  );
}
