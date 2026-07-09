import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { prisma } from "./prisma.js";
import { env, isProd } from "../config/env.js";

/**
 * Better Auth instance — the single source of truth for admin authentication.
 * Sessions live in our own MongoDB (Atlas) via the Prisma adapter (no third-party
 * auth service). Email/password only; no public sign-up (accounts are created by
 * the one-time `seed:owner` script or, later, an Owner invite). §13 / A2.
 *
 * Cross-origin note (Vercel frontend ↔ Railway API, Risk R1/R2): in production
 * the session cookie must be SameSite=None; Secure to survive the cross-site
 * request. Locally (both on localhost) the Lax default works. Configure the prod
 * cookie/domain during the Phase 0 auth spike before building on it.
 */
export const auth = betterAuth({
  database: prismaAdapter(prisma, { provider: "mongodb" }),
  secret: env.BETTER_AUTH_SECRET,
  baseURL: env.BACKEND_URL,
  basePath: "/api/auth",
  trustedOrigins: [env.FRONTEND_URL],
  emailAndPassword: {
    enabled: true,
    disableSignUp: true, // invite/seed only — no public registration
    minPasswordLength: 8,
  },
  user: {
    additionalFields: {
      role: {
        type: "string",
        required: false,
        defaultValue: "editor",
        input: false, // clients can never set their own role
      },
    },
  },
  advanced: {
    defaultCookieAttributes: isProd
      ? { sameSite: "none", secure: true }
      : { sameSite: "lax", secure: false },
  },
});

export type AuthSession = typeof auth.$Infer.Session;
