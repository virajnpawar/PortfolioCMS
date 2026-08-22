import { createHash, randomBytes } from "node:crypto";
import { env } from "../config/env.js";

/**
 * Share-link token primitives. The raw token is a 256-bit random value shown to
 * the Owner exactly once; only its SHA-256 hash is persisted, so a DB leak can't
 * reconstruct working links. §7.3 / §21 / R10.
 */

const BASE62 = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz";

/** 32 random bytes rendered as a base62 string (URL-safe, no padding). */
export function generateToken(): string {
  const bytes = randomBytes(32);
  let out = "";
  for (const b of bytes) out += BASE62[b % 62];
  return out;
}

/** SHA-256 hex of a raw token — stored and looked up (unique index). */
export function hashToken(raw: string): string {
  return createHash("sha256").update(raw).digest("hex");
}

/** Hash an IP with the app secret as salt, so stored analytics never hold raw IPs. */
export function hashIp(ip: string): string {
  return createHash("sha256").update(`ip:${ip}:${env.BETTER_AUTH_SECRET}`).digest("hex");
}

/** Salted hash of a client session id — pseudonymous, deterministic (so distinct-count works). */
export function hashSession(raw: string): string {
  return createHash("sha256").update(`sess:${raw}:${env.BETTER_AUTH_SECRET}`).digest("hex");
}

/** Pure validity check: enabled and not past its expiry. `expiresAt=null` = never. */
export function isValid(link: { isDisabled: boolean; expiresAt: Date | null }, now: Date = new Date()): boolean {
  if (link.isDisabled) return false;
  if (link.expiresAt !== null && link.expiresAt.getTime() <= now.getTime()) return false;
  return true;
}
