// Centralized environment variable validation.
// Import `env` from here instead of reading `process.env` directly across the app.

const TEST_JWT_SECRET = "test-only-jwt-secret-do-not-use-in-production-32bytes";
const PLACEHOLDER_JWT_SECRET = "change-me-to-a-long-random-secret";

export interface Env {
  NODE_ENV: string;
  PORT: number;
  DATABASE_URL: string;
  REDIS_URL: string;
  AI_PROVIDER: string;
  AI_MODEL: string;
  JWT_SECRET: string;
  JWT_EXPIRES_IN_SECONDS: number;
}

function parsePositiveInt(
  raw: string | undefined,
  name: string,
  defaultValue: number,
  max?: number
): number {
  if (raw === undefined || raw.trim() === "") {
    return defaultValue;
  }

  const trimmed = raw.trim();
  if (!/^\d+$/.test(trimmed)) {
    throw new Error(`Invalid ${name}: must be a positive integer`);
  }

  const parsed = Number(trimmed);
  if (!Number.isSafeInteger(parsed) || parsed < 1 || (max !== undefined && parsed > max)) {
    const rangeDesc = max !== undefined ? `between 1 and ${max}` : "greater than or equal to 1";
    throw new Error(`Invalid ${name}: must be an integer ${rangeDesc}`);
  }

  return parsed;
}

function parseJwtSecret(raw: string | undefined, nodeEnv: string): string {
  const trimmed = raw?.trim() ?? "";

  if (nodeEnv === "test") {
    return trimmed.length > 0 ? trimmed : TEST_JWT_SECRET;
  }

  if (trimmed.length === 0) {
    throw new Error("JWT_SECRET environment variable is required");
  }

  if (nodeEnv === "production") {
    if (trimmed === PLACEHOLDER_JWT_SECRET) {
      throw new Error("JWT_SECRET must not use the default placeholder in production");
    }
    if (trimmed.length < 32) {
      throw new Error("JWT_SECRET must be at least 32 characters in production");
    }
  }

  return trimmed;
}

export function loadEnv(rawEnv: NodeJS.ProcessEnv = process.env): Env {
  const rawNodeEnv = rawEnv.NODE_ENV?.trim() ?? "";
  const nodeEnv = rawNodeEnv.length > 0 ? rawNodeEnv : "development";

  return {
    NODE_ENV: nodeEnv,
    PORT: parsePositiveInt(rawEnv.PORT, "PORT", 3000, 65535),
    DATABASE_URL: rawEnv.DATABASE_URL ?? "",
    REDIS_URL: rawEnv.REDIS_URL ?? "",
    AI_PROVIDER: rawEnv.AI_PROVIDER ?? "gemini",
    AI_MODEL: rawEnv.AI_MODEL ?? "gemini-2.5-flash",
    JWT_SECRET: parseJwtSecret(rawEnv.JWT_SECRET, nodeEnv),
    JWT_EXPIRES_IN_SECONDS: parsePositiveInt(
      rawEnv.JWT_EXPIRES_IN_SECONDS,
      "JWT_EXPIRES_IN_SECONDS",
      3600
    ),
  };
}

export const env = loadEnv();
