export const MAX_PRODUCT_PHOTO_BYTES = 4 * 1024 * 1024;

export type ProductPhotoCode = "EMPTY" | "TOO_LARGE" | "INVALID_TYPE";

export class ProductPhotoError extends Error {
  constructor(
    public readonly code: ProductPhotoCode,
    message: string,
  ) {
    super(message);
    this.name = "ProductPhotoError";
  }
}

type ProductPhotoInfo = { extension: "jpg" | "png" | "webp"; mimeType: string };

function startsWith(bytes: Uint8Array, signature: number[]) {
  return signature.every((value, index) => bytes[index] === value);
}

function detectPhoto(bytes: Uint8Array): ProductPhotoInfo | null {
  if (startsWith(bytes, [0xff, 0xd8, 0xff])) {
    return { extension: "jpg", mimeType: "image/jpeg" };
  }
  if (startsWith(bytes, [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])) {
    return { extension: "png", mimeType: "image/png" };
  }
  const riff = new TextDecoder().decode(bytes.slice(0, 4));
  const webp = new TextDecoder().decode(bytes.slice(8, 12));
  if (riff === "RIFF" && webp === "WEBP") {
    return { extension: "webp", mimeType: "image/webp" };
  }
  return null;
}

export function inspectProductPhoto(bytes: Uint8Array, declaredType: string): ProductPhotoInfo {
  if (bytes.length === 0) {
    throw new ProductPhotoError("EMPTY", "Scegli una fotografia da caricare.");
  }
  if (bytes.length > MAX_PRODUCT_PHOTO_BYTES) {
    throw new ProductPhotoError("TOO_LARGE", "La fotografia supera il limite di 4 MB.");
  }
  const detected = detectPhoto(bytes);
  if (!detected || detected.mimeType !== declaredType.toLowerCase()) {
    throw new ProductPhotoError("INVALID_TYPE", "Usa una fotografia JPG, PNG oppure WebP.");
  }
  return detected;
}
