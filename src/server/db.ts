import { PrismaClient } from "@prisma/client";

if (!process.env.DATABASE_URL) {
  // In demo mode, we allow running without a DB (cookie-based mock session).
  // Otherwise, fail fast with a useful error message.
  if (process.env.NODE_ENV !== "production" && process.env.NEXT_PUBLIC_DEMO_MODE === "1") {
    console.warn("DATABASE_URL not set; running in DEMO_MODE without DB.");
  } else {
    throw new Error(
      "DATABASE_URL is not set. Create `.env.local` with DATABASE_URL (or use env.local via npm scripts), or enable NEXT_PUBLIC_DEMO_MODE=1 for DB-less demo.",
    );
  }
}

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const prisma =
  globalForPrisma.prisma ??
  new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

