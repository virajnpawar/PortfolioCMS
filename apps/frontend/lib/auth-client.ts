import { createAuthClient } from "better-auth/react";

/**
 * Better Auth browser client. Talks to the standalone API's /api/auth handler.
 * Cross-origin cookies require `credentials: include` (set by Better Auth) plus
 * the API's CORS `credentials: true` + matching cookie SameSite config (Risk R2).
 */
export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000",
  basePath: "/api/auth",
});

export const { signIn, signOut, useSession } = authClient;
