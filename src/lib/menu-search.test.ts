import assert from "node:assert/strict";
import test from "node:test";
import { filterMenuCategories } from "./menu-search";
import type { MenuCategory } from "@/types";

const categories = [
  {
    id: "pizze",
    name: "Pizze",
    slug: "pizze",
    description: "Forno a legna",
    emoji: "🍕",
    active: true,
    products: [
      { id: "1", name: "Margherita", description: "Pomodoro e basilico", categoryName: "Pizze" },
      { id: "2", name: "Diavola", description: "Salame piccante", categoryName: "Pizze" },
    ],
  },
] as MenuCategory[];

test("la ricerca trova nome, ingredienti e categoria senza distinguere maiuscole", () => {
  assert.equal(filterMenuCategories(categories, "MARGHERITA")[0].products.length, 1);
  assert.equal(filterMenuCategories(categories, "piccante")[0].products[0].name, "Diavola");
  assert.equal(filterMenuCategories(categories, "pizze")[0].products.length, 2);
});

test("una ricerca vuota restituisce il menu completo", () => {
  assert.equal(filterMenuCategories(categories, "   "), categories);
});
