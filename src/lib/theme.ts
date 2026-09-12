import type { CSSProperties } from "react";

/**
 * ═══════════════════════════════════════════════════════════════════
 *  TEMA / BRANDING
 *
 *  I due colori del ristorante (primaryColor e secondaryColor) sono
 *  salvati nel database. Qui vengono trasformati in variabili CSS che
 *  vengono applicate all'intero sito cliente.
 *
 *  Conseguenza pratica: per cambiare i colori di un ristorante basta
 *  modificare due valori HEX. Nessun file di stile da toccare.
 * ═══════════════════════════════════════════════════════════════════
 */

type Rgb = { r: number; g: number; b: number };

function hexToRgb(hex: string): Rgb {
  const clean = hex.replace("#", "").trim();
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const value = Number.parseInt(full.slice(0, 6), 16);
  if (Number.isNaN(value)) return { r: 200, g: 69, b: 47 };
  return {
    r: (value >> 16) & 255,
    g: (value >> 8) & 255,
    b: value & 255,
  };
}

function rgbToHex({ r, g, b }: Rgb): string {
  const toHex = (n: number) =>
    Math.max(0, Math.min(255, Math.round(n)))
      .toString(16)
      .padStart(2, "0");
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
}

/** Schiarisce (amount > 0) o scurisce (amount < 0) un colore. amount da -1 a 1. */
export function shade(hex: string, amount: number): string {
  const { r, g, b } = hexToRgb(hex);
  const target = amount < 0 ? 0 : 255;
  const ratio = Math.abs(amount);
  return rgbToHex({
    r: r + (target - r) * ratio,
    g: g + (target - g) * ratio,
    b: b + (target - b) * ratio,
  });
}

/** Luminanza percepita: serve a decidere se scrivere in bianco o in nero. */
function luminance(hex: string): number {
  const { r, g, b } = hexToRgb(hex);
  const channel = (c: number) => {
    const v = c / 255;
    return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

/**
 * Colore del testo da usare sopra uno sfondo colorato, scelto in modo
 * da garantire un contrasto leggibile (accessibilità).
 */
export function contrastText(hex: string): string {
  return luminance(hex) > 0.5 ? "#1C1917" : "#FFFFFF";
}

/** Versione con trasparenza, per gli sfondi tenui dei badge. */
export function withAlpha(hex: string, alpha: number): string {
  const { r, g, b } = hexToRgb(hex);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

/**
 * Variabili CSS del tema, da applicare con `style={buildThemeStyle(...)}`
 * sull'elemento che racchiude il sito del ristorante.
 */
export function buildThemeStyle(
  primaryColor: string,
  secondaryColor: string,
): CSSProperties {
  return {
    "--brand": primaryColor,
    "--brand-dark": shade(primaryColor, -0.18),
    "--brand-soft": withAlpha(primaryColor, 0.1),
    "--brand-softer": withAlpha(primaryColor, 0.05),
    "--brand-contrast": contrastText(primaryColor),
    "--accent": secondaryColor,
    "--accent-dark": shade(secondaryColor, -0.15),
    "--accent-soft": withAlpha(secondaryColor, 0.1),
    "--accent-contrast": contrastText(secondaryColor),
  } as CSSProperties;
}
