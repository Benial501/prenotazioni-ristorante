import type { ButtonHTMLAttributes, ReactNode } from "react";

/**
 * Pulsante di base usato in tutta l'applicazione.
 * Le varianti prendono automaticamente i colori del ristorante.
 */

type Variant = "primary" | "accent" | "secondary" | "ghost" | "danger";
type Size = "sm" | "md" | "lg";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-brand text-brand-contrast hover:bg-brand-dark active:bg-brand-dark shadow-sm",
  accent:
    "bg-accent text-accent-contrast hover:bg-accent-dark active:bg-accent-dark shadow-sm",
  secondary:
    "bg-surface text-ink border border-line hover:bg-canvas-deep active:bg-canvas-deep",
  ghost: "bg-transparent text-ink hover:bg-canvas-deep",
  danger: "bg-white text-[#b91c1c] border border-[#f1c9c9] hover:bg-[#fdf2f2]",
};

const SIZES: Record<Size, string> = {
  sm: "h-9 px-3 text-sm gap-1.5",
  md: "h-11 px-4 text-[15px] gap-2",
  lg: "h-14 px-6 text-base gap-2",
};

type Props = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: Variant;
  size?: Size;
  fullWidth?: boolean;
  children: ReactNode;
};

export function Button({
  variant = "primary",
  size = "md",
  fullWidth = false,
  className = "",
  children,
  ...rest
}: Props) {
  return (
    <button
      className={[
        "inline-flex items-center justify-center rounded-xl font-semibold",
        "transition-colors duration-150 select-none",
        "disabled:opacity-45 disabled:cursor-not-allowed",
        VARIANTS[variant],
        SIZES[size],
        fullWidth ? "w-full" : "",
        className,
      ].join(" ")}
      {...rest}
    >
      {children}
    </button>
  );
}
