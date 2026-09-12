import type { OptionGroupType } from "@/types";

/**
 * Come mostrare un'opzione al cliente.
 * Gli ingredienti da togliere sono salvati con il loro nome ("Basilico")
 * ma vanno letti come "Senza basilico".
 */
export function formatOptionLabel(type: OptionGroupType, name: string): string {
  if (type === "REMOVAL") {
    return `Senza ${name.toLowerCase()}`;
  }
  return name;
}

/** Simbolo compatto usato nel carrello e nella comanda. */
export function optionPrefix(type: OptionGroupType): string {
  if (type === "REMOVAL") return "−";
  if (type === "EXTRA") return "+";
  return "•";
}
