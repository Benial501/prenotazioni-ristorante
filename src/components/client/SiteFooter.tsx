import { WEEKDAY_NAMES } from "@/lib/datetime";
import type { RestaurantView } from "@/types";

/** Piè di pagina con contatti, indirizzo e orari di apertura. */
export function SiteFooter({ restaurant }: { restaurant: RestaurantView }) {
  // Raggruppa le fasce orarie per giorno, partendo dal lunedì.
  const order = [1, 2, 3, 4, 5, 6, 0];
  const byDay = order.map((weekday) => ({
    weekday,
    ranges: restaurant.openingHours.filter(
      (h) => h.weekday === weekday && !h.isClosed,
    ),
  }));

  return (
    <footer id="info" className="mt-12 border-t border-line bg-surface no-print">
      <div className="app-container grid gap-8 py-10 sm:grid-cols-2 lg:grid-cols-3">
        <div>
          <h2 className="font-display text-lg">{restaurant.name}</h2>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            {restaurant.description}
          </p>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-faint">
            Dove siamo
          </h3>
          <address className="mt-3 space-y-1 text-sm not-italic text-muted">
            <p>{restaurant.address}</p>
            <p>
              {restaurant.zipCode} {restaurant.city}
            </p>
            {restaurant.phone && (
              <p>
                <a
                  className="font-medium text-brand hover:underline"
                  href={`tel:${restaurant.phone.replace(/\s/g, "")}`}
                >
                  {restaurant.phone}
                </a>
              </p>
            )}
            {restaurant.email && (
              <p>
                <a
                  className="hover:underline"
                  href={`mailto:${restaurant.email}`}
                >
                  {restaurant.email}
                </a>
              </p>
            )}
          </address>
        </div>

        <div>
          <h3 className="text-sm font-semibold uppercase tracking-wide text-faint">
            Orari
          </h3>
          <dl className="mt-3 space-y-1 text-sm">
            {byDay.map(({ weekday, ranges }) => (
              <div key={weekday} className="flex justify-between gap-4">
                <dt className="text-muted">{WEEKDAY_NAMES[weekday]}</dt>
                <dd className="text-right tabular-nums text-ink">
                  {ranges.length === 0
                    ? "Chiuso"
                    : ranges
                        .map((r) => `${r.opensAt}–${r.closesAt}`)
                        .join(" · ")}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>

      <div className="border-t border-line">
        <div className="app-container flex flex-col gap-1 py-5 text-xs text-faint sm:flex-row sm:items-center sm:justify-between">
          <p>
            {restaurant.name}
            {restaurant.vatNumber ? ` — P.IVA ${restaurant.vatNumber}` : ""}
          </p>
          <p>
            Dati dimostrativi. Ristorante di fantasia creato per la demo del
            prodotto.
          </p>
        </div>
      </div>
    </footer>
  );
}
