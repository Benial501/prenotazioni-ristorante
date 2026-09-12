import assert from "node:assert/strict";
import test from "node:test";
import { customerNextPath, registerSchema } from "./auth-validation";

test("la registrazione non accetta un ruolo dal browser", () => {
  const parsed = registerSchema.parse({
    email: "Mario@Example.it",
    password: "password1",
    firstName: "Mario",
    lastName: "Rossi",
    phone: "333 1234567",
    role: "RESTAURANT",
  });
  assert.equal("role" in parsed, false);
  assert.equal(parsed.email, "mario@example.it");
});

test("la password richiede almeno otto caratteri", () => {
  assert.equal(
    registerSchema.safeParse({
      email: "a@b.it",
      password: "corta",
      firstName: "Anna",
      lastName: "Verdi",
      phone: "3331234567",
    }).success,
    false,
  );
});

test("un cliente non viene reindirizzato nell'area ristoratore", () => {
  assert.equal(customerNextPath("/admin/ordini"), "/profilo");
  assert.equal(customerNextPath("/r/casa-napoli/carrello"), "/r/casa-napoli/carrello");
  assert.equal(customerNextPath("https://example.com"), "/demo");
});
