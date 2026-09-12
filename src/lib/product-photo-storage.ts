import { randomUUID } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { put } from "@vercel/blob";

type StorageEnvironment = {
  VERCEL?: string;
  BLOB_READ_WRITE_TOKEN?: string;
};

export function photoStorageMode(environment: StorageEnvironment): "local" | "blob" {
  if (!environment.VERCEL) return "local";
  if (!environment.BLOB_READ_WRITE_TOKEN) {
    throw new Error("Archiviazione delle fotografie non configurata su Vercel.");
  }
  return "blob";
}

export async function saveProductPhoto(
  bytes: Uint8Array,
  extension: "jpg" | "png" | "webp",
  restaurantId: string,
): Promise<string> {
  const filename = `${randomUUID()}.${extension}`;
  if (photoStorageMode({
    VERCEL: process.env.VERCEL,
    BLOB_READ_WRITE_TOKEN: process.env.BLOB_READ_WRITE_TOKEN,
  }) === "blob") {
    const blob = await put(`products/${restaurantId}/${filename}`, Buffer.from(bytes), {
      access: "public",
      addRandomSuffix: false,
      contentType: extension === "jpg" ? "image/jpeg" : `image/${extension}`,
    });
    return blob.url;
  }

  const folder = path.join(process.cwd(), "public", "uploads", "products", restaurantId);
  await mkdir(folder, { recursive: true });
  await writeFile(path.join(folder, filename), bytes, { flag: "wx" });
  return `/uploads/products/${restaurantId}/${filename}`;
}
