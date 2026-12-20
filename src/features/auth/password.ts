import { randomBytes, scrypt, timingSafeEqual } from "node:crypto";

const SCRYPT_PREFIX = "scrypt";
const SALT_BYTES = 16;
const KEY_BYTES = 64;
const SCRYPT_OPTIONS = { N: 16384, r: 8, p: 1 } as const;
const HEX_REGEX = /^[0-9a-f]+$/i;

function deriveKey(password: string, salt: Buffer): Promise<Buffer> {
  return new Promise((resolve, reject) => {
    scrypt(password, salt, KEY_BYTES, SCRYPT_OPTIONS, (err, derivedKey) => {
      if (err) {
        reject(err);
        return;
      }
      resolve(derivedKey);
    });
  });
}

export async function hashPassword(password: string): Promise<string> {
  const saltBuf = randomBytes(SALT_BYTES);
  const derivedBuf = await deriveKey(password, saltBuf);
  return `${SCRYPT_PREFIX}$${saltBuf.toString("hex")}$${derivedBuf.toString("hex")}`;
}

export async function verifyPassword(password: string, storedHash: string): Promise<boolean> {
  if (typeof password !== "string" || typeof storedHash !== "string") {
    return false;
  }

  const parts = storedHash.split("$");
  if (parts.length !== 3) {
    return false;
  }

  const [prefix, saltHex, hashHex] = parts;
  if (
    prefix !== SCRYPT_PREFIX ||
    !saltHex ||
    !hashHex ||
    saltHex.length !== SALT_BYTES * 2 ||
    hashHex.length !== KEY_BYTES * 2 ||
    !HEX_REGEX.test(saltHex) ||
    !HEX_REGEX.test(hashHex)
  ) {
    return false;
  }

  const saltBuf = Buffer.from(saltHex, "hex");
  const expectedBuf = Buffer.from(hashHex, "hex");
  if (saltBuf.length !== SALT_BYTES || expectedBuf.length !== KEY_BYTES) {
    return false;
  }

  const derivedBuf = await deriveKey(password, saltBuf);
  if (derivedBuf.length !== expectedBuf.length) {
    return false;
  }

  return timingSafeEqual(derivedBuf, expectedBuf);
}
