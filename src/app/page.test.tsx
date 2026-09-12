import assert from "node:assert/strict";
import test from "node:test";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import LandingPage from "./page";

test("la home offre i contatti commerciali reali nella chiusura", () => {
  const html = renderToStaticMarkup(createElement(LandingPage));
  const footer = html.match(/<footer\b[\s\S]*<\/footer>/)?.[0] ?? "";

  assert.match(html, /href="tel:\+393923112440"/);
  assert.match(html, /Chiama \+39 392 311 2440/);
  assert.match(footer, /href="tel:\+393923112440"/);
  assert.match(footer, /href="mailto:christian\.sanmauro14@gmail\.com\?subject=Richiesta%20demo"/);
  assert.match(footer, /christian\.sanmauro14@gmail\.com/);
  assert.doesNotMatch(html, /000 0000000|ciao@iltuodominio\.it/);
});
