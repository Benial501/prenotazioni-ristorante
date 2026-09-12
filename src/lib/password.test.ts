import assert from "node:assert/strict";
import test from "node:test";
import { hashPassword, verifyPassword } from "./password";

test("la password corretta verifica l'hash e quella errata no", async () => {
  const stored = await hashPassword("password-demo-123");
  assert.equal(await verifyPassword("password-demo-123", stored), true);
  assert.equal(await verifyPassword("password-sbagliata", stored), false);
  assert.notEqual(stored, "password-demo-123");
});

test("un hash malformato viene rifiutato", async () => {
  assert.equal(await verifyPassword("password-demo-123", "non-valido"), false);
});
