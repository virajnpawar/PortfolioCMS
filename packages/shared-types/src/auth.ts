import { z } from "zod";

/**
 * Admin roles. Single-Owner MVP: exactly one `owner` per instance; `editor` is
 * architected for (schema + permission checks) but its invite/management UI is
 * deferred past the MVP.
 */
export const roleSchema = z.enum(["owner", "editor"]);
export type Role = z.infer<typeof roleSchema>;

/** Public shape of an authenticated admin (never includes password/secrets). */
export const adminSchema = z.object({
  id: z.string(),
  name: z.string(),
  email: z.string().email(),
  role: roleSchema,
  image: z.string().url().nullable().optional(),
  createdAt: z.string().datetime().or(z.date()),
});
export type Admin = z.infer<typeof adminSchema>;

export const loginInputSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, "Password must be at least 8 characters."),
});
export type LoginInput = z.infer<typeof loginInputSchema>;
