import { createHmac, timingSafeEqual } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { env } from "./env.js";
import { AppError } from "./errors.js";

declare global {
  // eslint-disable-next-line @typescript-eslint/no-namespace
  namespace Express {
    interface Request {
      userId?: string | undefined;
    }
  }
}

export interface JwtPayload {
  sub: string;
  iat: number;
  exp: number;
}

const BASE64URL_SEGMENT_REGEX = /^[A-Za-z0-9_-]+$/;
const BEARER_HEADER_REGEX = /^Bearer (\S+)$/i;

function isPlainObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function encodeBase64UrlJson(value: unknown): string {
  return Buffer.from(JSON.stringify(value), "utf8").toString("base64url");
}

export function signJwt(payload: { sub: string }, options?: { expiresInSeconds?: number }): string {
  const nowSec = Math.floor(Date.now() / 1000);
  const ttlSec = options?.expiresInSeconds ?? env.JWT_EXPIRES_IN_SECONDS;

  const header = { alg: "HS256", typ: "JWT" } as const;
  const claims: JwtPayload = {
    sub: payload.sub,
    iat: nowSec,
    exp: nowSec + ttlSec,
  };

  const encodedHeader = encodeBase64UrlJson(header);
  const encodedPayload = encodeBase64UrlJson(claims);
  const signingInput = `${encodedHeader}.${encodedPayload}`;
  const signature = createHmac("sha256", env.JWT_SECRET).update(signingInput).digest("base64url");

  return `${signingInput}.${signature}`;
}

export function verifyJwt(token: string): JwtPayload {
  if (typeof token !== "string") {
    throw new AppError(401, "Unauthorized");
  }

  const parts = token.split(".");
  if (parts.length !== 3) {
    throw new AppError(401, "Unauthorized");
  }

  const [encodedHeader, encodedPayload, actualSig] = parts;
  if (
    !encodedHeader ||
    !encodedPayload ||
    !actualSig ||
    !BASE64URL_SEGMENT_REGEX.test(encodedHeader) ||
    !BASE64URL_SEGMENT_REGEX.test(encodedPayload) ||
    !BASE64URL_SEGMENT_REGEX.test(actualSig)
  ) {
    throw new AppError(401, "Unauthorized");
  }

  try {
    const headerRaw = Buffer.from(encodedHeader, "base64url").toString("utf8");
    const header: unknown = JSON.parse(headerRaw);
    if (!isPlainObject(header) || header.alg !== "HS256" || header.typ !== "JWT") {
      throw new AppError(401, "Unauthorized");
    }

    const signingInput = `${encodedHeader}.${encodedPayload}`;
    const expectedSig = createHmac("sha256", env.JWT_SECRET)
      .update(signingInput)
      .digest("base64url");

    const actualBuf = Buffer.from(actualSig, "utf8");
    const expectedBuf = Buffer.from(expectedSig, "utf8");
    if (actualBuf.length !== expectedBuf.length || !timingSafeEqual(actualBuf, expectedBuf)) {
      throw new AppError(401, "Unauthorized");
    }

    const payloadRaw = Buffer.from(encodedPayload, "base64url").toString("utf8");
    const payload: unknown = JSON.parse(payloadRaw);
    if (
      !isPlainObject(payload) ||
      typeof payload.sub !== "string" ||
      payload.sub.length === 0 ||
      typeof payload.iat !== "number" ||
      !Number.isFinite(payload.iat) ||
      typeof payload.exp !== "number" ||
      !Number.isFinite(payload.exp)
    ) {
      throw new AppError(401, "Unauthorized");
    }

    const nowSec = Math.floor(Date.now() / 1000);
    if (nowSec >= payload.exp) {
      throw new AppError(401, "Unauthorized");
    }

    return {
      sub: payload.sub,
      iat: payload.iat,
      exp: payload.exp,
    };
  } catch {
    throw new AppError(401, "Unauthorized");
  }
}

export function requireAuth(req: Request, _res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (typeof authHeader !== "string") {
    next(new AppError(401, "Unauthorized"));
    return;
  }

  const match = BEARER_HEADER_REGEX.exec(authHeader);
  const token = match?.[1];
  if (!token) {
    next(new AppError(401, "Unauthorized"));
    return;
  }

  try {
    const payload = verifyJwt(token);
    req.userId = payload.sub;
    next();
  } catch (err) {
    next(err);
  }
}
