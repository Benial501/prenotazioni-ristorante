import React from "react";
import { CakeSlice, CookingPot, CupSoda, Pizza, Salad, Sandwich, Soup, Sparkles, Utensils, type LucideIcon } from "lucide-react";

const icons = {
  pizza: Pizza,
  special: Sparkles,
  fries: CookingPot,
  sandwich: Sandwich,
  pasta: Soup,
  salad: Salad,
  dessert: CakeSlice,
  drinks: CupSoda,
  utensils: Utensils,
} satisfies Record<string, LucideIcon>;

export type CategoryIconType = keyof typeof icons;

export const CATEGORY_ICON_OPTIONS: { value: CategoryIconType; label: string }[] = [
  { value: "pizza", label: "Pizza" },
  { value: "special", label: "Specialità" },
  { value: "fries", label: "Fritti" },
  { value: "sandwich", label: "Panini" },
  { value: "pasta", label: "Pasta" },
  { value: "salad", label: "Insalate" },
  { value: "dessert", label: "Dolci" },
  { value: "drinks", label: "Bevande" },
  { value: "utensils", label: "Altro" },
];

// Valori già salvati nelle installazioni precedenti; non serve migrare il DB.
const legacy: Record<string, CategoryIconType> = Object.fromEntries(
  [["1F355", "pizza"], ["2B50", "special"], ["1F35F", "fries"],
    ["1F96A", "sandwich"], ["1F354", "sandwich"], ["1F35D", "pasta"],
    ["1F957", "salad"], ["1F370", "dessert"], ["1F964", "drinks"]]
    .map(([code, type]) => [String.fromCodePoint(parseInt(code, 16)), type as CategoryIconType]),
);

export function categoryIconType(value: string, name = ""): CategoryIconType {
  if (value in icons) return value as CategoryIconType;
  if (legacy[value]) return legacy[value];
  const label = name.toLowerCase();
  if (/special|gourmet/.test(label)) return "special";
  if (/pizz/.test(label)) return "pizza";
  if (/fritt|antipast/.test(label)) return "fries";
  if (/panin|burger/.test(label)) return "sandwich";
  if (/past|prim/.test(label)) return "pasta";
  if (/insalat|verdure/.test(label)) return "salad";
  if (/dolc|dessert/.test(label)) return "dessert";
  if (/bevand|bibit|drink/.test(label)) return "drinks";
  return "utensils";
}

export function CategoryIcon({ value, name, size = 24, className = "" }: {
  value: string; name?: string; size?: number; className?: string;
}) {
  const Icon = icons[categoryIconType(value, name)];
  return <Icon size={size} strokeWidth={1.8} className={className} aria-hidden="true" />;
}
