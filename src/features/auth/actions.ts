// Server/API business logic for the auth feature.
// Keep Express routes in src/app/ thin and delegate logic here.

import type { RegisterInput, LoginInput } from "./schema.js";

export async function registerUser(_input: RegisterInput): Promise<void> {
  throw new Error("Not implemented: see docs/specs/01-auth.md");
}

export async function loginUser(_input: LoginInput): Promise<void> {
  throw new Error("Not implemented: see docs/specs/01-auth.md");
}
