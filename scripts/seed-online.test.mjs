import assert from "node:assert/strict";
import test from "node:test";
import { validateOnlineSeedEnvironment } from "./seed-online.mjs";

test("il seed online rifiuta URL assente o SQLite", () => {
  assert.throws(() => validateOnlineSeedEnvironment({}), /PostgreSQL/);
  assert.throws(() => validateOnlineSeedEnvironment({ DATABASE_URL: "file:./dev.db" }), /PostgreSQL/);
});

test("il seed online rifiuta la password dimostrativa", () => {
  assert.throws(
    () => validateOnlineSeedEnvironment({ DATABASE_URL: "postgresql://demo@localhost/demo", DEMO_RESTAURANT_PASSWORD: "demo-ristorante" }),
    /password/i,
  );
});

test("il seed online accetta un database PostgreSQL e una password nuova", () => {
  assert.doesNotThrow(() => validateOnlineSeedEnvironment({
    DATABASE_URL: "postgresql://demo@localhost/demo",
    DEMO_RESTAURANT_PASSWORD: "password-unica-di-prova-2026",
  }));
});
