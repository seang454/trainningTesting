import { beforeEach, describe, expect, it } from "vitest";
import { db, resetDb } from "../../db/index.js";
import { verifyJwt } from "../../lib/auth.js";
import { AppError } from "../../lib/errors.js";
import { loginUser, registerUser } from "./actions.js";
import { hashPassword, verifyPassword } from "./password.js";
import { parseLoginInput, parseRegisterInput } from "./schema.js";

function expectAppError(fn: () => unknown, statusCode: number): void {
  try {
    fn();
    expect.fail(`Expected AppError(${statusCode}) to be thrown`);
  } catch (err) {
    expect(err).toBeInstanceOf(AppError);
    if (err instanceof AppError) {
      expect(err.statusCode).toBe(statusCode);
    }
  }
}

async function expectAsyncAppError(
  promise: Promise<unknown>,
  statusCode: number,
  message?: string
): Promise<void> {
  try {
    await promise;
    expect.fail(`Expected async AppError(${statusCode}) to be rejected`);
  } catch (err) {
    expect(err).toBeInstanceOf(AppError);
    if (err instanceof AppError) {
      expect(err.statusCode).toBe(statusCode);
      if (message !== undefined) {
        expect(err.message).toBe(message);
      }
    }
  }
}

describe("auth schemas", () => {
  describe("parseRegisterInput", () => {
    it("trims and lowercases email while preserving password", () => {
      const parsed = parseRegisterInput({
        email: "  Alice.Smith@Example.COM ",
        password: " Password123! ",
      });
      expect(parsed).toEqual({
        email: "alice.smith@example.com",
        password: " Password123! ",
      });
    });

    it.each([
      "",
      "   ",
      "not-an-email",
      "a@b",
      "user@",
      "@example.com",
      "a b@example.com",
      `${"a".repeat(245)}@example.com`,
    ])("rejects invalid email %j with 400", (email) => {
      expectAppError(() => parseRegisterInput({ email, password: "password123" }), 400);
    });

    it.each(["", "1234567", "short", "a".repeat(129)])(
      "rejects invalid register password length with 400",
      (password) => {
        expectAppError(() => parseRegisterInput({ email: "user@example.com", password }), 400);
      }
    );

    it.each([
      null,
      undefined,
      [],
      "string",
      123,
      true,
      { email: 123, password: "password123" },
      { email: "user@example.com", password: 12345678 },
      {},
    ])("rejects non-plain-object or non-string fields (%j) with 400", (body) => {
      expectAppError(() => parseRegisterInput(body), 400);
    });
  });

  describe("parseLoginInput", () => {
    it("trims and lowercases email", () => {
      const parsed = parseLoginInput({
        email: "  BOB@Example.com  ",
        password: "secret",
      });
      expect(parsed).toEqual({
        email: "bob@example.com",
        password: "secret",
      });
    });

    it.each([
      null,
      undefined,
      [],
      "string",
      42,
      { email: "bad", password: "pw" },
      { email: "bob@example.com", password: "" },
      { email: 123, password: "pw" },
      { email: "bob@example.com", password: null },
      { email: "bob@example.com", password: "a".repeat(129) },
    ])("rejects invalid login payload (%j) with 400", (body) => {
      expectAppError(() => parseLoginInput(body), 400);
    });
  });
});

describe("password hashing", () => {
  it("generates unique salted scrypt hashes for identical passwords", async () => {
    const hash1 = await hashPassword("my-strong-password");
    const hash2 = await hashPassword("my-strong-password");

    expect(hash1).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    expect(hash2).toMatch(/^scrypt\$[0-9a-f]{32}\$[0-9a-f]{128}$/);
    expect(hash1).not.toBe(hash2);
  });

  it("verifies matching passwords and rejects wrong passwords", async () => {
    const hash = await hashPassword("correct-horse-battery");
    expect(await verifyPassword("correct-horse-battery", hash)).toBe(true);
    expect(await verifyPassword("wrong-password", hash)).toBe(false);
  });

  it.each([
    "",
    "plaintext",
    "scrypt$onlytwo",
    "bcrypt$00112233445566778899aabbccddeeff$00",
    "scrypt$short$deadbeef",
    "scrypt$zzzzzzzzzzzzzzzzzzzzzzzzzzzzzzzz$zzzz",
    "scrypt$00112233445566778899aabbccddeeff$0011$extra",
  ])("returns false for malformed hash %j without throwing", async (malformed) => {
    expect(await verifyPassword("any-password", malformed)).toBe(false);
  });
});

describe("auth actions", () => {
  beforeEach(() => {
    resetDb();
  });

  it("registers a user without returning passwordHash and stores a salted hash", async () => {
    const user = await registerUser({
      email: "alice@example.com",
      password: "super-secret-password",
    });

    expect(user).toBeDefined();
    expect(typeof user.id).toBe("string");
    expect(user.id.length).toBeGreaterThan(0);
    expect(user.email).toBe("alice@example.com");
    expect(typeof user.createdAt).toBe("string");
    expect("passwordHash" in user).toBe(false);

    const stored = db.findUserByEmail("alice@example.com");
    expect(stored).toBeDefined();
    expect(stored?.passwordHash).not.toBe("super-secret-password");
    expect(stored?.passwordHash).toMatch(/^scrypt\$/);
  });

  it("rejects duplicate email registration with 409", async () => {
    await registerUser({
      email: "alice@example.com",
      password: "super-secret-password",
    });

    await expectAsyncAppError(
      registerUser({
        email: "ALICE@EXAMPLE.COM",
        password: "another-password-123",
      }),
      409,
      "Email already registered"
    );
  });

  it("logs in valid user and returns a signed JWT for that user", async () => {
    const created = await registerUser({
      email: "bob@example.com",
      password: "password-1234",
    });

    const result = await loginUser({
      email: "bob@example.com",
      password: "password-1234",
    });

    expect(typeof result.token).toBe("string");
    const payload = verifyJwt(result.token);
    expect(payload.sub).toBe(created.id);
  });

  it("rejects unknown email and wrong password with 401", async () => {
    await registerUser({
      email: "bob@example.com",
      password: "password-1234",
    });

    await expectAsyncAppError(
      loginUser({ email: "unknown@example.com", password: "password-1234" }),
      401,
      "Invalid email or password"
    );

    await expectAsyncAppError(
      loginUser({ email: "bob@example.com", password: "wrong-password" }),
      401,
      "Invalid email or password"
    );
  });
});
