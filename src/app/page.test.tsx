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

test("l'intestazione non ripete i pulsanti già presenti nella home", () => {
  const html = renderToStaticMarkup(createElement(LandingPage));
  const header = html.match(/<header\b[\s\S]*?<\/header>/)?.[0] ?? "";

  assert.ok(header.includes("Asporto"));
  assert.equal(header.includes("Vedi la demo"), false);
  assert.equal(header.includes("Richiedi una demo"), false);
});

test("la presentazione non usa emoji decorative", () => {
  const html = renderToStaticMarkup(createElement(LandingPage));

  assert.equal(/[\u{1F300}-\u{1FAFF}]/u.test(html), false);
});

test("la spiegazione della demo mostra l'accesso ristoratore", () => {
  const html = renderToStaticMarkup(createElement(LandingPage));
  const hero = html.match(/<section\b[\s\S]*?<\/section>/)?.[0] ?? "";

  assert.ok(hero.indexOf("Accesso ristoratore") > hero.indexOf("Prova il sito dimostrativo"));
  assert.match(hero, /ristoratore@casanapoli\.demo/);
  assert.match(hero, /PizzaDemo12!/);
  assert.match(hero, /href="\/admin\/ordini"/);
});
