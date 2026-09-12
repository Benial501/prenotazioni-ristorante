import { randomBytes, scrypt as scryptCallback, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const scrypt = promisify(scryptCallback);
const KEY_LENGTH = 64;

async function derive(password: string, salt: Buffer, length: number) {
  return (await scrypt(password, salt, length)) as Buffer;
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16);
  const key = await derive(password, salt, KEY_LENGTH);
  return `scrypt$${salt.toString("base64url")}$${key.toString("base64url")}`;
}

export async function verifyPassword(password: string, stored: string) {
  try {
    const [version, saltText, keyText] = stored.split("$");
    if (version !== "scrypt" || !saltText || !keyText) return false;
    const expected = Buffer.from(keyText, "base64url");
    if (expected.length !== KEY_LENGTH) return false;
    const actual = await derive(password, Buffer.from(saltText, "base64url"), expected.length);
    return timingSafeEqual(expected, actual);
  } catch {
    return false;
  }
}
