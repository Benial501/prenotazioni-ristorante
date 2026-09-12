import assert from "node:assert/strict";
import test from "node:test";
import { canAccessRole, hashSessionToken } from "./auth";

test("l'hash del token è stabile e non espone il token", () => {
  const hash = hashSessionToken("token-segreto");
  assert.equal(hash, hashSessionToken("token-segreto"));
  assert.equal(hash.includes("token-segreto"), false);
});

test("un cliente non può accedere come ristoratore", () => {
  assert.equal(canAccessRole("CUSTOMER", "RESTAURANT"), false);
  assert.equal(canAccessRole("RESTAURANT", "RESTAURANT"), true);
});
