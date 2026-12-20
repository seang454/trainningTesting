// Database client template (replace with Prisma, Drizzle, or pg when ready).
import { env } from "../lib/env.js";
import { logger } from "../lib/logger.js";

export interface DbClient {
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
}

export const db: DbClient = {
  isConnected: false,
  async connect() {
    if (!env.DATABASE_URL) {
      logger.warn("DATABASE_URL is not set; skipping database connection.");
      return;
    }
    this.isConnected = true;
    logger.info("Database connected.");
  },
  async disconnect() {
    this.isConnected = false;
    logger.info("Database disconnected.");
  },
};
