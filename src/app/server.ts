import express, { type ErrorRequestHandler, type Express } from "express";
import { router } from "./routes.js";
import { env } from "../lib/env.js";
import { AppError } from "../lib/errors.js";
import { logger } from "../lib/logger.js";

const errorHandler: ErrorRequestHandler = (err, _req, res, _next) => {
  if (err instanceof AppError) {
    res
      .status(err.statusCode)
      .json(err.details ? { error: err.message, details: err.details } : { error: err.message });
    return;
  }

  if (
    err instanceof SyntaxError &&
    "status" in err &&
    (err as { status?: unknown }).status === 400
  ) {
    res.status(400).json({ error: "Invalid JSON payload" });
    return;
  }

  const message = err instanceof Error ? err.message : "Unknown error";
  logger.error("Unhandled request error", { error: message });
  res.status(500).json({ error: "Internal server error" });
};

export function createApp(): Express {
  const app = express();

  app.use(express.json({ limit: "1mb" }));
  app.use(express.static("public"));

  app.use("/api", router);
  app.use(errorHandler);

  return app;
}

// Start the server only when executed directly (not when imported by tests).
if (process.env.NODE_ENV !== "test") {
  const app = createApp();
  app.listen(env.PORT, () => {
    logger.info(`Server running at http://localhost:${env.PORT}`);
  });
}
