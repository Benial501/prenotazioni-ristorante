import assert from "node:assert/strict";
import test from "node:test";
import { toCheckoutCustomer } from "./checkout-profile";

test("il profilo cliente diventa il valore iniziale del checkout", () => {
  assert.deepEqual(toCheckoutCustomer({ firstName: " Anna ", lastName: "Verdi", phone: "333 1112222", email: "ANNA@EXAMPLE.IT" }), {
    firstName: "Anna", lastName: "Verdi", phone: "333 1112222", email: "anna@example.it",
  });
});

test("senza profilo il checkout parte vuoto", () => {
  assert.deepEqual(toCheckoutCustomer(null), { firstName: "", lastName: "", phone: "", email: "" });
});
