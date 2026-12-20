import { AppError } from "../../lib/errors.js";

export interface RegisterInput {
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface AuthTokenResponse {
  token: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_EMAIL_LENGTH = 254;
const MIN_REGISTER_PASSWORD_LENGTH = 8;
const MIN_LOGIN_PASSWORD_LENGTH = 1;
const MAX_PASSWORD_LENGTH = 128;

function assertPlainObject(body: unknown): Record<string, unknown> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new AppError(400, "Invalid request body");
  }
  return body as Record<string, unknown>;
}

function parseEmail(value: unknown): string {
  if (typeof value !== "string") {
    throw new AppError(400, "Invalid email address");
  }

  const normalized = value.trim().toLowerCase();
  if (
    normalized.length === 0 ||
    normalized.length > MAX_EMAIL_LENGTH ||
    !EMAIL_REGEX.test(normalized)
  ) {
    throw new AppError(400, "Invalid email address");
  }

  return normalized;
}

function parsePassword(value: unknown, minLength: number, errorMessage: string): string {
  if (typeof value !== "string") {
    throw new AppError(400, errorMessage);
  }

  if (value.length < minLength || value.length > MAX_PASSWORD_LENGTH) {
    throw new AppError(400, errorMessage);
  }

  return value;
}

export function parseRegisterInput(body: unknown): RegisterInput {
  const record = assertPlainObject(body);
  const email = parseEmail(record.email);
  const password = parsePassword(
    record.password,
    MIN_REGISTER_PASSWORD_LENGTH,
    `Password must be between ${MIN_REGISTER_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters`
  );

  return { email, password };
}

export function parseLoginInput(body: unknown): LoginInput {
  const record = assertPlainObject(body);
  const email = parseEmail(record.email);
  const password = parsePassword(
    record.password,
    MIN_LOGIN_PASSWORD_LENGTH,
    `Password must be between ${MIN_LOGIN_PASSWORD_LENGTH} and ${MAX_PASSWORD_LENGTH} characters`
  );

  return { email, password };
}
