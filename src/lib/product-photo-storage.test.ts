import assert from "node:assert/strict";
import test from "node:test";
import { photoStorageMode } from "./product-photo-storage";

test("sul Mac le fotografie restano nella cartella locale", () => {
  assert.equal(photoStorageMode({}), "local");
});

test("su Vercel senza token Blob il caricamento viene rifiutato", () => {
  assert.throws(
    () => photoStorageMode({ VERCEL: "1" }),
    /archiviazione delle fotografie non configurata/i,
  );
});

test("su Vercel con token Blob viene scelta l'archiviazione persistente", () => {
  assert.equal(photoStorageMode({ VERCEL: "1", BLOB_READ_WRITE_TOKEN: "token-di-test" }), "blob");
});
