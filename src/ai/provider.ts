// Model provider abstraction (Gemini, Claude, OpenAI, or local models).
// Switch providers via AI_PROVIDER and AI_MODEL in .env without changing agent code.

import { env } from "../lib/env.js";

export function getActiveModelConfig() {
  return {
    provider: env.AI_PROVIDER,
    model: env.AI_MODEL,
  };
}
