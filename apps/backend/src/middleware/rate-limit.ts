import rateLimit from "express-rate-limit";
import { RedisStore } from "rate-limit-redis";
import { redis } from "../lib/redis.js";

/**
 * Redis-backed rate limiting when REDIS_URL is set; in-memory fallback otherwise
 * (dev only). Strictest limits belong on /auth/* and /contact (§21). This is the
 * moderate global limiter; per-route limiters override where needed.
 */
function makeStore() {
  const client = redis;
  if (!client) return undefined; // express-rate-limit default (in-memory)
  return new RedisStore({
    sendCommand: (...args: string[]) =>
      client.call(...(args as [string, ...string[]])) as Promise<never>,
  });
}

export const globalRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 300,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  store: makeStore(),
});

export const authRateLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  store: makeStore(),
});

/**
 * Analytics public endpoints — stricter than global because these are
 * unauthenticated; 60 requests/minute per IP. Bot-filter is also applied
 * app-side (see analytics.service.isBot) but rate-limiting is the first
 * line of defence. §12.6 / R3
 */
export const analyticsRateLimiter = rateLimit({
  windowMs: 60 * 1000,
  limit: 60,
  standardHeaders: "draft-7",
  legacyHeaders: false,
  store: makeStore(),
});
