import { formatOptionLabel } from "@/lib/option-label";
import { formatPriceDelta } from "@/lib/money";
import type { OptionGroupType } from "@/types";

/**
 * Elenco compatto delle personalizzazioni scelte.
 * Riutilizzato nel carrello, nella conferma d'ordine e nell'area
 * ristorante, così la stessa personalizzazione si legge sempre uguale.
 */
export function OptionList({
  options,
  currency,
  showPrices = false,
  className = "",
}: {
  options: { id?: string; name: string; type: OptionGroupType; price: number }[];
  currency?: string;
  showPrices?: boolean;
  className?: string;
}) {
  if (options.length === 0) return null;

  // Le varianti vanno per prime, poi extra, poi le rimozioni.
  const weight: Record<OptionGroupType, number> = {
    VARIANT: 0,
    CHOICE: 1,
    EXTRA: 2,
    REMOVAL: 3,
  };
  const sorted = [...options].sort((a, b) => weight[a.type] - weight[b.type]);

  return (
    <ul className={`space-y-0.5 text-sm text-muted ${className}`}>
      {sorted.map((option, index) => (
        <li key={option.id ?? `${option.name}-${index}`} className="flex gap-1.5">
          <span aria-hidden="true" className="text-faint">
            {option.type === "REMOVAL" ? "−" : option.type === "EXTRA" ? "+" : "·"}
          </span>
          <span>
            {option.type === "REMOVAL"
              ? formatOptionLabel(option.type, option.name)
              : option.name}
          </span>
          {showPrices && option.price !== 0 && currency && (
            <span className="tabular-nums text-faint">
              {formatPriceDelta(option.price, currency)}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}
