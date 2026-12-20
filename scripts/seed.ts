// One-off database seed script. Run with: npx tsx scripts/seed.ts
import { db } from "../src/db/index.js";
import { logger } from "../src/lib/logger.js";

async function main() {
  await db.connect();
  logger.info("Seed script template finished.");
  await db.disconnect();
}

main().catch((err: unknown) => {
  logger.error("Seed script failed", { error: String(err) });
  process.exit(1);
});
