import { z } from "zod";

export const mediaSchema = z.object({
  id: z.string(),
  url: z.string().url(),
  thumbnailUrl: z.string().url().nullable().optional(),
  originalFilename: z.string(),
  mimeType: z.string(),
  resourceType: z.string().nullable().optional(), // "image" | "video"
  format: z.string().nullable().optional(),
  sizeBytes: z.number().int().nonnegative(),
  width: z.number().int().positive().nullable().optional(),
  height: z.number().int().positive().nullable().optional(),
  altText: z.string().nullable().optional(),
  createdAt: z.string().datetime().or(z.date()),
});
export type Media = z.infer<typeof mediaSchema>;

/** Per-file upload caps (authoritative copy enforced server-side too). §16.6 */
export const MEDIA_LIMITS = {
  imageMaxBytes: 10 * 1024 * 1024, // 10 MB
  videoMaxBytes: 25 * 1024 * 1024, // 25 MB
  imageMimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif", "image/gif", "image/svg+xml"],
  videoMimeTypes: ["video/mp4", "video/webm"],
} as const;
