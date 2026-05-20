import { logger } from "@/utils/logger";
import { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma: PrismaClient | undefined };

export const prisma = globalForPrisma.prisma ?? new PrismaClient({
    log: process.env.NODE_ENV === "development" ? ["query", "error", "warn"] : ["error"],  
});

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = prisma;

export const connectDatabase = async () => {
    await prisma.$connect();
    logger.info("Auth database connection established successfully.");
};

export const disconnectDatabase = async () => {
    await prisma.$disconnect();
    logger.info("Auth database connection closed.");
}