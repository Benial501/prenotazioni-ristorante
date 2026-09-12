import { PrismaClient } from "@prisma/client";

/**
 * Istanza unica di Prisma.
 * In sviluppo Next.js ricarica i moduli a ogni salvataggio: senza questo
 * accorgimento si aprirebbero decine di connessioni al database.
 */
const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined;
};

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;
