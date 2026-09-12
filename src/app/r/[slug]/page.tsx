import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getMenu, getRestaurant } from "@/lib/restaurant";
import { getAvailablePickupDays } from "@/lib/orders";
import { WEEKDAY_NAMES } from "@/lib/datetime";
import { CategoryIcon } from "@/components/ui/CategoryIcon";
import { Check } from "lucide-react";

/**
 * HOME DEL RISTORANTE
 * Hero, stato di apertura, categorie del menu e informazioni pratiche.
 * Le categorie sono generate dai dati, mai scritte a mano nel layout.
 */

export default async function RestaurantHomePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const restaurant = await getRestaurant(slug);
  if (!restaurant) notFound();

  const [categories, pickupDays] = await Promise.all([
    getMenu(restaurant.id, true),
    getAvailablePickupDays(restaurant.id),
  ]);

  const today = pickupDays[0];
  const nextSlot = pickupDays
    .find((d) => d.hasAvailability)
    ?.slots.find((s) => s.status === "AVAILABLE");
  const nextDay = pickupDays.find((d) => d.hasAvailability);

  return (
    <>
      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section className="overflow-hidden bg-surface">
        <div className="app-container app-hero grid items-center gap-8 pb-9 pt-6 sm:py-14 lg:grid-cols-[0.9fr_1.1fr] lg:py-16">
          <div className="app-hero-copy">
            <p className="mb-5 text-sm font-medium text-muted">
              Ciao, cosa ordini oggi?
            </p>
            <p className="mb-3 inline-flex items-center gap-2 rounded-full bg-brand-soft px-3 py-1 text-sm font-semibold text-brand">
              <span
                className="h-2 w-2 rounded-full"
                style={{
                  background: nextSlot ? "#16a34a" : "#9a938c",
                }}
                aria-hidden="true"
              />
              {nextSlot && nextDay
                ? `Ritiro disponibile ${nextDay.label.toLowerCase()} dalle ${nextSlot.time}`
                : "Ordini online chiusi in questo momento"}
            </p>

            <h1 className="max-w-xl text-4xl sm:text-5xl lg:text-6xl">
              {restaurant.messages.heroTitle}
            </h1>

            <p className="mt-4 max-w-prose text-lg leading-relaxed text-muted">
              {restaurant.messages.heroSubtitle}
            </p>

            <div className="mt-7 flex gap-3">
              <Link
                href={`/r/${restaurant.slug}/menu`}
                className="hero-order-button inline-flex h-14 flex-1 items-center justify-center rounded-2xl bg-brand px-6 text-base font-semibold text-brand-contrast sm:flex-none sm:px-8"
              >
                {restaurant.messages.heroCta}
              </Link>
              {restaurant.phone && (
                <a
                  href={`tel:${restaurant.phone.replace(/\s/g, "")}`}
                  className="hidden h-14 items-center justify-center rounded-2xl border border-line bg-surface px-8 text-base font-semibold transition-colors hover:bg-canvas-deep sm:inline-flex"
                >
                  Chiama {restaurant.phone}
                </a>
              )}
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-muted">
              {["Ritiro all'orario che scegli tu", "Personalizzi ogni piatto", "Paghi al ritiro"].map((benefit) => <li key={benefit} className="inline-flex items-center gap-1.5"><Check size={16} className="text-accent" aria-hidden="true" />{benefit}</li>)}
            </ul>
          </div>

          <div className="app-hero-image relative mx-auto aspect-[1/0.78] w-full max-w-lg overflow-hidden rounded-[2rem] bg-canvas-deep lg:max-w-none">
            <Image
              src="/images/products/pizza.svg"
              alt=""
              fill
              sizes="(max-width: 1024px) 512px, 600px"
              className="object-cover"
              priority
            />
          </div>
        </div>
      </section>

      {/* ── CATEGORIE ────────────────────────────────────────────── */}
      <section className="app-container py-12">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <h2 className="text-2xl sm:text-3xl">Cosa vuoi ordinare?</h2>
            <p className="mt-1 text-muted">Scegli una categoria per iniziare.</p>
          </div>
          <Link
            href={`/r/${restaurant.slug}/menu`}
            className="hidden shrink-0 font-semibold text-brand hover:underline sm:block"
          >
            Vedi tutto il menu →
          </Link>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.id}
              href={`/r/${restaurant.slug}/menu#${category.slug}`}
              className="group flex flex-col rounded-2xl border border-line bg-surface p-4 transition-shadow hover:shadow-[var(--shadow-soft)]"
            >
              <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-brand-soft text-brand">
                <CategoryIcon value={category.emoji} name={category.name} size={27} />
              </span>
              <span className="mt-3 font-display text-lg font-semibold group-hover:text-brand">
                {category.name}
              </span>
              <span className="mt-0.5 text-sm text-muted">
                {category.products.length}{" "}
                {category.products.length === 1 ? "prodotto" : "prodotti"}
              </span>
            </Link>
          ))}
        </div>

        <Link
          href={`/r/${restaurant.slug}/menu`}
          className="mt-6 inline-flex h-12 w-full items-center justify-center rounded-xl border border-line bg-surface font-semibold sm:hidden"
        >
          Vedi tutto il menu
        </Link>
      </section>

      {/* ── COME FUNZIONA ────────────────────────────────────────── */}
      <section className="border-y border-line bg-surface">
        <div className="app-container py-12">
          <h2 className="text-2xl sm:text-3xl">Come funziona</h2>
          <ol className="mt-6 grid gap-5 sm:grid-cols-3">
            {[
              {
                title: "Scegli e personalizza",
                text: "Aggiungi extra, togli quello che non ti piace, lascia una nota per la cucina.",
              },
              {
                title: "Indica l'orario",
                text: "Scegli il giorno e l'ora in cui passerai a ritirare. Prepariamo tutto per quel momento.",
              },
              {
                title: "Ritira e paghi",
                text: "Vieni in negozio all'orario scelto. Paghi in cassa, senza attese.",
              },
            ].map((step, index) => (
              <li key={step.title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-brand-soft font-display text-lg font-semibold text-brand"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="font-display text-lg">{step.title}</h3>
                  <p className="mt-1 text-sm leading-relaxed text-muted">
                    {step.text}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ── ORARI DI OGGI ────────────────────────────────────────── */}
      {today && (
        <section className="app-container py-12">
          <div className="rounded-2xl border border-line bg-surface p-6">
            <h2 className="text-xl">
              {WEEKDAY_NAMES[today.weekday]} —{" "}
              {today.closed ? (
                <span className="text-muted">chiuso</span>
              ) : (
                <span className="text-brand">aperti</span>
              )}
            </h2>
            <p className="mt-2 text-muted">
              {today.closed
                ? `Oggi non riceviamo ordini. ${
                    nextDay ? `Prossimo ritiro disponibile: ${nextDay.label.toLowerCase()}.` : ""
                  }`
                : today.hasAvailability
                  ? `Puoi ritirare oggi dalle ${today.slots.find((s) => s.status === "AVAILABLE")?.time} in poi.`
                  : restaurant.messages.noSlotsAvailable}
            </p>
          </div>
        </section>
      )}
    </>
  );
}
