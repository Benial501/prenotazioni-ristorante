import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { CategoryIcon, categoryIconType } from "./CategoryIcon";

test("le categorie storiche con emoji diventano icone SVG", () => {
  for (const [name, value, expected] of [
    ["Pizze", "🍕", "pizza"],
    ["Pizze speciali", "⭐", "special"],
    ["Fritti", "🍟", "fries"],
    ["Panini", "🥪", "sandwich"],
    ["Pasta", "🍝", "pasta"],
    ["Insalate", "🥗", "salad"],
  ]) {
    assert.equal(categoryIconType(value, name), expected);
    const html = renderToStaticMarkup(createElement(CategoryIcon, { value, name }));
    assert.match(html, /<svg\b/);
    assert.doesNotMatch(html, /[\u{1F300}-\u{1FAFF}]/u);
  }
});

test("una categoria sconosciuta usa un'icona neutra", () => {
  assert.equal(categoryIconType("", "Altro"), "utensils");
});
