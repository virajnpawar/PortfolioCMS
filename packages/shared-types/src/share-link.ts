import { z } from "zod";

/**
 * Share Links — token-gated access to a hidden/private project for a recipient who
 * never signs in. The raw token is the credential; the server stores only its
 * SHA-256 hash and returns the raw token exactly once (on create/regenerate). §7.3 / §12.7
 */

/** Expiry rule for a new/regenerated link. `null` = never expires. */
export const createShareLinkInputSchema = z.object({
  expiresInDays: z.number().int().positive().max(3650).nullable(),
});
export type CreateShareLinkInput = z.infer<typeof createShareLinkInputSchema>;

/** Admin lifecycle action on an existing link. */
export const updateShareLinkInputSchema = z.object({
  action: z.enum(["disable", "enable", "regenerate"]),
});
export type UpdateShareLinkInput = z.infer<typeof updateShareLinkInputSchema>;

/** Link metadata returned to the admin. NEVER includes the raw token or its hash. */
export const shareLinkSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  expiresAt: z.string().datetime().or(z.date()).nullable(),
  isDisabled: z.boolean(),
  lastAccessedAt: z.string().datetime().or(z.date()).nullable(),
  createdAt: z.string().datetime().or(z.date()),
  viewCount: z.number().int().nonnegative(),
  uniqueVisitors: z.number().int().nonnegative(),
});
export type ShareLinkDTO = z.infer<typeof shareLinkSchema>;

/** create/regenerate response — metadata plus the raw token, shown exactly once. */
export const createShareLinkResultSchema = shareLinkSchema.extend({
  token: z.string(),
});
export type CreateShareLinkResult = z.infer<typeof createShareLinkResultSchema>;
