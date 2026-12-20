import { randomUUID } from "node:crypto";
import { db, type PublicUser } from "../../db/index.js";
import { signJwt } from "../../lib/auth.js";
import { AppError } from "../../lib/errors.js";
import { hashPassword, verifyPassword } from "./password.js";
import type { AuthTokenResponse, LoginInput, RegisterInput } from "./schema.js";

const DUMMY_SCRYPT_HASH = `scrypt$${"00".repeat(16)}$${"00".repeat(64)}`;

export async function registerUser(input: RegisterInput): Promise<PublicUser> {
  const normalizedEmail = input.email.trim().toLowerCase();
  if (db.findUserByEmail(normalizedEmail)) {
    throw new AppError(409, "Email already registered");
  }

  const passwordHash = await hashPassword(input.password);
  const created = db.createUser({
    id: randomUUID(),
    email: normalizedEmail,
    passwordHash,
    createdAt: new Date().toISOString(),
  });

  return {
    id: created.id,
    email: created.email,
    createdAt: created.createdAt,
  };
}

export async function loginUser(input: LoginInput): Promise<AuthTokenResponse> {
  const normalizedEmail = input.email.trim().toLowerCase();
  const user = db.findUserByEmail(normalizedEmail);

  if (!user) {
    await verifyPassword(input.password, DUMMY_SCRYPT_HASH);
    throw new AppError(401, "Invalid email or password");
  }

  const valid = await verifyPassword(input.password, user.passwordHash);
  if (!valid) {
    throw new AppError(401, "Invalid email or password");
  }

  return {
    token: signJwt({ sub: user.id }),
  };
}
