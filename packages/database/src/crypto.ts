import { createHash, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { v7 as uuidv7 } from "uuid";

export function newId(): string {
  return uuidv7();
}

export function hashPassword(password: string): string {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const verify = scryptSync(password, salt, 64);
  const actual = Buffer.from(hash, "hex");
  if (actual.length !== verify.length) return false;
  return timingSafeEqual(actual, verify);
}

export function hashToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

export function sha256(content: Buffer | string): string {
  return createHash("sha256").update(content).digest("hex");
}
