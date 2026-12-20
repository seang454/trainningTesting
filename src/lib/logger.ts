// Structured logger helper. Never pass passwords, tokens, or API keys here.

export const logger = {
  info(message: string, meta?: Record<string, unknown>) {
    console.log(JSON.stringify({ level: "info", message, ...(meta ?? {}) }));
  },
  warn(message: string, meta?: Record<string, unknown>) {
    console.warn(JSON.stringify({ level: "warn", message, ...(meta ?? {}) }));
  },
  error(message: string, meta?: Record<string, unknown>) {
    console.error(JSON.stringify({ level: "error", message, ...(meta ?? {}) }));
  },
};
