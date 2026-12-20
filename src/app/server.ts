import express, { type Express } from "express";
import { router } from "./routes.js";
import { env } from "../lib/env.js";
import { logger } from "../lib/logger.js";

export function createApp(): Express {
  const app = express();

  app.use(express.json({ limit: "1mb" }));
  app.use(express.static("public"));

  app.use("/api", router);

  return app;
}

// Start the server only when executed directly (not when imported by tests).
if (process.env.NODE_ENV !== "test") {
  const app = createApp();
  app.listen(env.PORT, () => {
    logger.info(`Server running at http://localhost:${env.PORT}`);
  });
}
