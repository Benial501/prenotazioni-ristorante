import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import { prisma } from "./db";

export const SESSION_COOKIE = "restaurant_session";
const SESSION_SECONDS = 60 * 60 * 24 * 30;

export type UserRole = "CUSTOMER" | "RESTAURANT";

export class AuthError extends Error {
  constructor(
    message: string,
    public readonly status: 401 | 403 = 401,
  ) {
    super(message);
    this.name = "AuthError";
  }
}

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function canAccessRole(actual: string, required: UserRole) {
  return actual === required;
}

export async function createSession(userId: string) {
  const token = randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_SECONDS * 1000);
  await prisma.session.create({
    data: { userId, tokenHash: hashSessionToken(token), expiresAt },
  });
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function getCurrentUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (!token) return null;
  const session = await prisma.session.findUnique({
    where: { tokenHash: hashSessionToken(token) },
    include: {
      user: {
        include: {
          restaurant: {
            include: {
              openingHours: { orderBy: [{ weekday: "asc" as const }, { opensAt: "asc" as const }] },
              closures: true,
            },
          },
        },
      },
    },
  });
  if (!session || session.expiresAt <= new Date()) {
    if (session) await prisma.session.delete({ where: { id: session.id } });
    return null;
  }
  return session.user;
}

export async function deleteCurrentSession() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE)?.value;
  if (token) {
    await prisma.session.deleteMany({
      where: { tokenHash: hashSessionToken(token) },
    });
  }
  cookieStore.delete(SESSION_COOKIE);
}

async function requireRole(role: UserRole) {
  const user = await getCurrentUser();
  if (!user) throw new AuthError("Accedi per continuare.", 401);
  if (!canAccessRole(user.role, role)) {
    throw new AuthError("Non hai accesso a questa sezione.", 403);
  }
  return user;
}

export const requireCustomerUser = () => requireRole("CUSTOMER");
export const requireRestaurantUser = () => requireRole("RESTAURANT");
