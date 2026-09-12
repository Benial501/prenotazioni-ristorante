"use client";

/**
 * Selettore di quantità:  [ − ]  2  [ + ]
 * Rispetta la quantità minima e massima definite sul prodotto.
 */

type Props = {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  /** Etichetta per gli screen reader, es. "Quantità di Margherita" */
  label?: string;
  size?: "sm" | "md";
};

export function QuantityStepper({
  value,
  onChange,
  min = 1,
  max = 99,
  label = "Quantità",
  size = "md",
}: Props) {
  const dimension = size === "sm" ? "h-9 w-9 text-lg" : "h-12 w-12 text-xl";
  const canDecrease = value > min;
  const canIncrease = value < max;

  const buttonClass = [
    "flex items-center justify-center rounded-full border border-line bg-surface",
    "font-semibold text-ink transition-colors",
    "hover:bg-canvas-deep disabled:opacity-35 disabled:cursor-not-allowed",
    dimension,
  ].join(" ");

  return (
    <div className="flex items-center gap-3" role="group" aria-label={label}>
      <button
        type="button"
        className={buttonClass}
        onClick={() => canDecrease && onChange(value - 1)}
        disabled={!canDecrease}
        aria-label="Diminuisci quantità"
      >
        −
      </button>
      <span
        className={`min-w-8 text-center font-semibold tabular-nums ${
          size === "sm" ? "text-base" : "text-lg"
        }`}
        aria-live="polite"
      >
        {value}
      </span>
      <button
        type="button"
        className={buttonClass}
        onClick={() => canIncrease && onChange(value + 1)}
        disabled={!canIncrease}
        aria-label="Aumenta quantità"
      >
        +
      </button>
    </div>
  );
}
