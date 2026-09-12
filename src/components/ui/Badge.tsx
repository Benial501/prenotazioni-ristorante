import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  /** "brand" usa i colori del ristorante, "neutral" è grigio */
  tone?: "brand" | "neutral" | "accent";
  className?: string;
};

/** Etichetta piccola, usata per "Novità", "Piccante", stati, ecc. */
export function Badge({ children, tone = "brand", className = "" }: Props) {
  const tones = {
    brand: "bg-brand-soft text-brand",
    accent: "bg-accent-soft text-accent",
    neutral: "bg-canvas-deep text-muted",
  };
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${tones[tone]} ${className}`}
    >
      {children}
    </span>
  );
}
