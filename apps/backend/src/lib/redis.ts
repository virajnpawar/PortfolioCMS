import { Redis } from "ioredis";
import { env } from "../config/env.js";

/**
 * Redis client for rate limiting + cache. Optional in development: if REDIS_URL
 * is unset we return null and the rate limiter falls back to an in-memory store.
 * In production REDIS_URL should always be set (see Risk R2 / §21.4).
 */
export const redis: Redis | null = env.REDIS_URL
  ? new Redis(env.REDIS_URL, { maxRetriesPerRequest: 3, lazyConnect: false })
  : null;

if (!redis && env.NODE_ENV !== "test") {
  // eslint-disable-next-line no-console
  console.warn("⚠️  REDIS_URL not set — using in-memory rate-limit store (dev only).");
}
