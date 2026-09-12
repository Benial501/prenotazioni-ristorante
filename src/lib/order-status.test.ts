import assert from "node:assert/strict";
import test from "node:test";
import { nextAction, ORDER_STATUS_LABELS } from "./order-status";

test("un nuovo ordine propone solo la conferma di ricezione", () => {
  assert.deepEqual(nextAction("NUOVO"), {
    label: "Conferma ordine ricevuto",
    next: "IN_PREPARAZIONE",
  });
});

test("dopo la conferma non propone altre azioni operative", () => {
  assert.equal(ORDER_STATUS_LABELS.IN_PREPARAZIONE, "Confermato");
  assert.equal(nextAction("IN_PREPARAZIONE"), null);
  assert.equal(nextAction("PRONTO"), null);
});
