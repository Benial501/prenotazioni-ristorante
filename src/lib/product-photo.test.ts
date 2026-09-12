import assert from "node:assert/strict";
import test from "node:test";
import {
  ProductPhotoError,
  inspectProductPhoto,
} from "./product-photo";

test("riconosce una foto JPEG dal contenuto e assegna l'estensione corretta", () => {
  const photo = inspectProductPhoto(
    new Uint8Array([0xff, 0xd8, 0xff, 0xe0, 0x00]),
    "image/jpeg",
  );
  assert.deepEqual(photo, { extension: "jpg", mimeType: "image/jpeg" });
});

test("rifiuta un file che dichiara di essere una foto ma non lo è", () => {
  assert.throws(
    () => inspectProductPhoto(new TextEncoder().encode("non è una foto"), "image/jpeg"),
    (error) => error instanceof ProductPhotoError && error.code === "INVALID_TYPE",
  );
});

test("rifiuta fotografie oltre il limite di quattro megabyte", () => {
  const bytes = new Uint8Array(4 * 1024 * 1024 + 1);
  bytes.set([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.throws(
    () => inspectProductPhoto(bytes, "image/png"),
    (error) => error instanceof ProductPhotoError && error.code === "TOO_LARGE",
  );
});

test("accetta PNG e WebP reali", () => {
  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  const webp = new TextEncoder().encode("RIFF0000WEBP");
  assert.equal(inspectProductPhoto(png, "image/png").extension, "png");
  assert.equal(inspectProductPhoto(webp, "image/webp").extension, "webp");
});
