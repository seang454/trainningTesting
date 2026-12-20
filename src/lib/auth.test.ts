import { createHmac } from "node:crypto";
import type { NextFunction, Request, Response } from "express";
import { describe, it, expect } from "vitest";
import { requireAuth, signJwt, verifyJwt } from "./auth.js";
import { env, loadEnv } from "./env.js";
import { AppError } from "./errors.js";

function encodeBase64Url(input: string): string {
  return Buffer.from(input, "utf8").toString("base64url");
}

function signRaw(encodedHeader: string, encodedPayload: string, secret = env.JWT_SECRET): string {
  const sig = createHmac("sha256", secret)
    .update(`${encodedHeader}.${encodedPayload}`)
    .digest("base64url");
  return `${encodedHeader}.${encodedPayload}.${sig}`;
}

function expectUnauthorized(fn: () => unknown): void {
  try {
    fn();
    expect.fail("Expected AppError(401, 'Unauthorized') to be thrown");
  } catch (err) {
    expect(err).toBeInstanceOf(AppError);
    if (err instanceof AppError) {
      expect(err.statusCode).toBe(401);
      expect(err.message).toBe("Unauthorized");
    }
  }
}

function runRequireAuth(authorization: unknown): {
  req: Request;
  nextArg: unknown;
  called: boolean;
} {
  const req = {
    headers: authorization === undefined ? {} : { authorization },
  } as unknown as Request;
  const res = {} as Response;
  let nextArg: unknown;
  let called = false;
  const next: NextFunction = (err?: unknown) => {
    called = true;
    nextArg = err;
  };
  requireAuth(req, res, next);
  return { req, nextArg, called };
}

describe("JWT signJwt and verifyJwt", () => {
  it("signs and verifies a valid token round-trip", () => {
    const token = signJwt({ sub: "user-123" });
    const payload = verifyJwt(token);

    expect(payload.sub).toBe("user-123");
    expect(typeof payload.iat).toBe("number");
    expect(typeof payload.exp).toBe("number");
    expect(payload.exp).toBeGreaterThan(payload.iat);
  });

  it("rejects expired tokens with 401", () => {
    const expiredToken = signJwt({ sub: "user-123" }, { expiresInSeconds: -1 });
    expectUnauthorized(() => verifyJwt(expiredToken));

    const boundaryExpiredToken = signJwt({ sub: "user-123" }, { expiresInSeconds: 0 });
    expectUnauthorized(() => verifyJwt(boundaryExpiredToken));
  });

  it("rejects tokens with tampered signature or payload with 401", () => {
    const token = signJwt({ sub: "user-123" });
    const [header, payload, signature] = token.split(".");
    const tamperedSig = `${signature?.slice(0, -1) ?? ""}${signature?.endsWith("a") ? "b" : "a"}`;
    expectUnauthorized(() => verifyJwt(`${header}.${payload}.${tamperedSig}`));

    const tamperedPayload = encodeBase64Url(
      JSON.stringify({ sub: "attacker", iat: 1, exp: 9999999999 })
    );
    expectUnauthorized(() => verifyJwt(`${header}.${tamperedPayload}.${signature}`));
  });

  it.each([
    ["empty string", ""],
    ["1 segment", "abc"],
    ["2 segments", "abc.def"],
    ["4 segments", "a.b.c.d"],
    ["empty middle segment", "a..c"],
    ["invalid base64url chars", "a+b.c/d.e=f"],
    ["non-JSON header", `${encodeBase64Url("{bad")}.${encodeBase64Url("{}")}.sig`],
  ])("rejects malformed token (%s) with 401", (_label, token) => {
    expectUnauthorized(() => verifyJwt(token));
  });

  it.each([
    ["null header", null],
    ["array header", ["HS256"]],
    ["string header", "HS256"],
    ["alg none", { alg: "none", typ: "JWT" }],
    ["wrong alg", { alg: "RS256", typ: "JWT" }],
    ["wrong typ", { alg: "HS256", typ: "JWS" }],
  ])("rejects invalid JWT header (%s) with 401", (_label, headerObj) => {
    const h = encodeBase64Url(JSON.stringify(headerObj));
    const p = encodeBase64Url(
      JSON.stringify({ sub: "user-1", iat: 1, exp: Math.floor(Date.now() / 1000) + 60 })
    );
    const token = signRaw(h, p);
    expectUnauthorized(() => verifyJwt(token));
  });

  it.each([
    ["null payload", null],
    ["array payload", ["user-1"]],
    ["string payload", "user-1"],
    ["empty sub", { sub: "", iat: 1, exp: 9999999999 }],
    ["missing sub", { iat: 1, exp: 9999999999 }],
    ["non-numeric exp", { sub: "user-1", iat: 1, exp: "9999999999" }],
    ["non-numeric iat", { sub: "user-1", iat: "1", exp: 9999999999 }],
  ])("rejects invalid JWT payload (%s) with 401", (_label, payloadObj) => {
    const h = encodeBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const p = encodeBase64Url(JSON.stringify(payloadObj));
    const token = signRaw(h, p);
    expectUnauthorized(() => verifyJwt(token));
  });

  it("rejects non-JSON payload even with valid signature", () => {
    const h = encodeBase64Url(JSON.stringify({ alg: "HS256", typ: "JWT" }));
    const p = encodeBase64Url("{not-valid-json");
    const token = signRaw(h, p);
    expectUnauthorized(() => verifyJwt(token));
  });
});

describe("loadEnv", () => {
  it("falls back to test JWT_SECRET and default numeric values in test env", () => {
    const loaded = loadEnv({ NODE_ENV: "test" });
    expect(loaded.NODE_ENV).toBe("test");
    expect(loaded.PORT).toBe(3000);
    expect(loaded.JWT_EXPIRES_IN_SECONDS).toBe(3600);
    expect(loaded.JWT_SECRET).toBe("test-only-jwt-secret-do-not-use-in-production-32bytes");

    const custom = loadEnv({ NODE_ENV: "test", JWT_SECRET: "  custom-secret  " });
    expect(custom.JWT_SECRET).toBe("custom-secret");
  });

  it("treats blank or whitespace PORT and JWT_EXPIRES_IN_SECONDS as defaults", () => {
    const loaded = loadEnv({
      NODE_ENV: "test",
      PORT: "   ",
      JWT_EXPIRES_IN_SECONDS: "",
    });
    expect(loaded.PORT).toBe(3000);
    expect(loaded.JWT_EXPIRES_IN_SECONDS).toBe(3600);
  });

  it.each(["0", "-1", "65536", "abc", "3.14"])(
    "throws on invalid non-empty PORT value: %s",
    (badPort) => {
      expect(() => loadEnv({ NODE_ENV: "test", PORT: badPort })).toThrow();
    }
  );

  it.each(["0", "-1", "abc", "3.14"])(
    "throws on invalid non-empty JWT_EXPIRES_IN_SECONDS value: %s",
    (badTtl) => {
      expect(() => loadEnv({ NODE_ENV: "test", JWT_EXPIRES_IN_SECONDS: badTtl })).toThrow();
    }
  );

  it("throws when JWT_SECRET is missing or blank outside test env", () => {
    expect(() => loadEnv({ NODE_ENV: "development" })).toThrow();
    expect(() => loadEnv({ NODE_ENV: "development", JWT_SECRET: "   " })).toThrow();
    expect(() => loadEnv({ NODE_ENV: "production" })).toThrow();
  });

  it("throws when JWT_SECRET is weak (< 32 chars) or placeholder in production", () => {
    expect(() => loadEnv({ NODE_ENV: "production", JWT_SECRET: "short-secret" })).toThrow();
    expect(() =>
      loadEnv({
        NODE_ENV: "production",
        JWT_SECRET: "change-me-to-a-long-random-secret",
      })
    ).toThrow();

    const prod = loadEnv({
      NODE_ENV: "production",
      JWT_SECRET: "a-very-strong-production-secret-at-least-32-chars",
    });
    expect(prod.NODE_ENV).toBe("production");
    expect(prod.PORT).toBe(3000);
  });
});

describe("requireAuth middleware", () => {
  it.each([
    ["missing header", undefined],
    ["array header", ["Bearer token"]],
    ["non-Bearer scheme", "Basic dXNlcjpwYXNz"],
    ["missing token after Bearer", "Bearer "],
    ["Bearer without space", "Bearer"],
    ["extra leading space", "Bearer  token"],
    ["extra trailing token", "Bearer token extra"],
    ["invalid token", "Bearer not-a-jwt"],
  ])("calls next with 401 AppError when authorization is invalid (%s)", (_label, header) => {
    const { req, nextArg, called } = runRequireAuth(header);
    expect(called).toBe(true);
    expect(req.userId).toBeUndefined();
    expect(nextArg).toBeInstanceOf(AppError);
    if (nextArg instanceof AppError) {
      expect(nextArg.statusCode).toBe(401);
      expect(nextArg.message).toBe("Unauthorized");
    }
  });

  it("rejects expired Bearer token with 401", () => {
    const expired = signJwt({ sub: "user-1" }, { expiresInSeconds: -5 });
    const { req, nextArg, called } = runRequireAuth(`Bearer ${expired}`);
    expect(called).toBe(true);
    expect(req.userId).toBeUndefined();
    expect(nextArg).toBeInstanceOf(AppError);
    if (nextArg instanceof AppError) {
      expect(nextArg.statusCode).toBe(401);
    }
  });

  it.each(["Bearer", "bearer", "BeArEr"])(
    "accepts case-insensitive %s scheme and attaches req.userId",
    (scheme) => {
      const token = signJwt({ sub: "user-42" });
      const { req, nextArg, called } = runRequireAuth(`${scheme} ${token}`);
      expect(called).toBe(true);
      expect(nextArg).toBeUndefined();
      expect(req.userId).toBe("user-42");
    }
  );
});
