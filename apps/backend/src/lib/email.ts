import { Resend } from "resend";
import { env } from "../config/env.js";

/**
 * Resend transactional email (contact notifications, password reset, share-link
 * emails). Lazily constructed — not required for Phase 0.
 */
let client: Resend | null = null;

export function getEmailClient(): Resend {
  if (!env.RESEND_API_KEY) {
    throw new Error("Resend is not configured (set RESEND_API_KEY).");
  }
  client ??= new Resend(env.RESEND_API_KEY);
  return client;
}
