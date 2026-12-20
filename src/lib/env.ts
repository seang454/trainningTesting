// Centralized environment variable validation.
// Import `env` from here instead of reading `process.env` directly across the app.

export const env = {
  NODE_ENV: process.env.NODE_ENV ?? "development",
  PORT: Number(process.env.PORT ?? 3000),
  DATABASE_URL: process.env.DATABASE_URL ?? "",
  REDIS_URL: process.env.REDIS_URL ?? "",
  AI_PROVIDER: process.env.AI_PROVIDER ?? "gemini",
  AI_MODEL: process.env.AI_MODEL ?? "gemini-2.5-flash",
};
