import { z } from "zod";
import { paginationQuerySchema } from "./api.js";

/** Project status lifecycle. §15.3 / A3. `featured` & `private` are independent flags. */
export const projectStatusSchema = z.enum(["draft", "published", "hidden", "archived"]);
export type ProjectStatus = z.infer<typeof projectStatusSchema>;

/** The 13 content block types. §16.2 / §11.4 */
export const blockTypeSchema = z.enum([
  "title",
  "heading",
  "paragraph",
  "image",
  "gallery",
  "video",
  "embed",
  "code",
  "quote",
  "divider",
  "button",
  "spacer",
  "custom_html",
]);
export type BlockType = z.infer<typeof blockTypeSchema>;

/**
 * Per-type `data` payloads (stored as JSONB). Modeled as a discriminated union so
 * both the editor and the public renderer get exhaustive, type-checked handling.
 */
export const blockDataSchema = z.discriminatedUnion("type", [
  z.object({ type: z.literal("title"), text: z.string() }),
  z.object({ type: z.literal("heading"), text: z.string(), level: z.union([z.literal(2), z.literal(3), z.literal(4)]) }),
  z.object({ type: z.literal("paragraph"), html: z.string() }),
  // `url`/`urls` denormalize the resolved Cloudinary URL(s) at author time so the
  // public renderer needs no media join. Optional → lenient for legacy/partial data.
  z.object({ type: z.literal("image"), mediaId: z.string(), url: z.string().optional(), caption: z.string().optional(), alt: z.string().optional() }),
  z.object({ type: z.literal("gallery"), mediaIds: z.array(z.string()), urls: z.array(z.string()).optional(), layout: z.enum(["grid", "carousel"]) }),
  // For source "upload", `urlOrMediaId` holds the Cloudinary video URL directly.
  z.object({ type: z.literal("video"), source: z.enum(["upload", "youtube", "vimeo"]), urlOrMediaId: z.string() }),
  // `url` is a plain string (not .url()) so a freshly-added block with an empty
  // URL doesn't fail autosave; the backend host-allowlist runs once it's non-empty.
  z.object({ type: z.literal("embed"), provider: z.enum(["youtube", "vimeo", "figma", "codepen", "spotify"]), url: z.string() }),
  z.object({ type: z.literal("code"), language: z.string(), code: z.string() }),
  z.object({ type: z.literal("quote"), text: z.string(), attribution: z.string().optional() }),
  z.object({ type: z.literal("divider"), style: z.enum(["solid", "dashed"]) }),
  z.object({ type: z.literal("button"), label: z.string(), url: z.string(), style: z.enum(["primary", "secondary"]) }),
  z.object({ type: z.literal("spacer"), heightPx: z.number().int().positive() }),
  z.object({ type: z.literal("custom_html"), html: z.string() }),
]);
export type BlockData = z.infer<typeof blockDataSchema>;

/**
 * A single stored block. Blocks live as an embedded ordered array on the Project
 * document (not a separate collection), so there is no `projectId` — the block is
 * inside the project. `id` is a client-generated nanoid (stable across reorders);
 * `position` is re-sequenced from array index server-side on every write.
 */
export const blockSchema = z.object({
  id: z.string(),
  type: blockTypeSchema,
  position: z.number().int().nonnegative(),
  data: blockDataSchema,
});
export type Block = z.infer<typeof blockSchema>;

/** Back-compat alias for the stored block shape. */
export const contentBlockSchema = blockSchema;
export type ContentBlock = Block;

/** Upper bound on blocks per project — guards the autosave payload. §16.2 */
export const MAX_BLOCKS = 200;

/** Autosave PUT body for `/admin/projects/:id/blocks` — the whole ordered array. */
export const updateBlocksInputSchema = z.object({
  blocks: z.array(blockSchema).max(MAX_BLOCKS),
});
export type UpdateBlocksInput = z.infer<typeof updateBlocksInputSchema>;

/**
 * Allowlisted hosts per embed/video provider. Shared by backend validation
 * (reject non-allowlisted embed/video URLs on write) and the public renderer
 * (only render iframes for these hosts). §16.6 / R10. Matched against the URL's
 * hostname, allowing an exact match or a subdomain (e.g. `www.youtube.com`).
 */
export const EMBED_PROVIDER_HOSTS: Record<string, readonly string[]> = {
  youtube: ["youtube.com", "youtu.be"],
  vimeo: ["vimeo.com"],
  figma: ["figma.com"],
  codepen: ["codepen.io"],
  spotify: ["open.spotify.com"],
};

/** Slug rules. §15.2 */
export const slugSchema = z
  .string()
  .min(1)
  .max(120)
  .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Slug must be lowercase alphanumeric with single hyphens.");

export const projectSchema = z.object({
  id: z.string(),
  title: z.string().min(1),
  slug: slugSchema,
  excerpt: z.string().max(200).nullable().optional(),
  status: projectStatusSchema,
  isFeatured: z.boolean(),
  isPrivate: z.boolean(),
  featuredImageId: z.string().nullable().optional(),
  projectUrl: z.string().url().nullable().optional(),
  githubUrl: z.string().url().nullable().optional(),
  client: z.string().nullable().optional(),
  projectType: z.string().nullable().optional(),
  technologies: z.array(z.string()),
  readingTimeMinutes: z.number().int().nonnegative().nullable().optional(),
  viewCount: z.number().int().nonnegative(),
  blocks: z.array(blockSchema).optional(),
  createdAt: z.string().datetime().or(z.date()),
  updatedAt: z.string().datetime().or(z.date()),
});
export type Project = z.infer<typeof projectSchema>;

/** Create-project input (metadata only; status defaults to draft server-side). §12.9 */
export const createProjectInputSchema = z.object({
  title: z.string().min(1, "Title is required."),
  excerpt: z.string().max(200).optional(),
  client: z.string().optional(),
  projectType: z.string().optional(),
  technologies: z.array(z.string()).default([]),
  categoryIds: z.array(z.string()).default([]),
  tagIds: z.array(z.string()).default([]),
});
export type CreateProjectInput = z.infer<typeof createProjectInputSchema>;

/**
 * Update-project input — all metadata/settings fields, each optional (partial
 * update). Status is intentionally excluded: it transitions via a dedicated
 * endpoint (§12.3). Slug edits are allowed but the client warns post-publish (§15.2).
 */
export const updateProjectInputSchema = z
  .object({
    title: z.string().min(1),
    slug: slugSchema,
    excerpt: z.string().max(200).nullable(),
    featuredImageId: z.string().nullable(),
    ogImageId: z.string().nullable(),
    isFeatured: z.boolean(),
    isPrivate: z.boolean(),
    projectUrl: z.string().url().nullable(),
    githubUrl: z.string().url().nullable(),
    client: z.string().nullable(),
    projectType: z.string().nullable(),
    technologies: z.array(z.string()),
    colorPalette: z.array(z.string()).nullable(),
    fontsUsed: z.array(z.string()),
    readingTimeMinutes: z.number().int().nonnegative().nullable(),
    estimatedCompletionDate: z.string().date().nullable(),
    publishDate: z.string().datetime().nullable(),
    seoTitle: z.string().nullable(),
    seoDescription: z.string().nullable(),
    isIndexed: z.boolean(),
    inSitemap: z.boolean(),
    categoryIds: z.array(z.string()),
    tagIds: z.array(z.string()),
  })
  .partial();
export type UpdateProjectInput = z.infer<typeof updateProjectInputSchema>;

/** Status transition. §12.3 / §15.3 */
export const updateStatusInputSchema = z.object({ status: projectStatusSchema });
export type UpdateStatusInput = z.infer<typeof updateStatusInputSchema>;

/** Sort options. Public exposes newest/oldest/featured; admin adds the rest. §14.3 / §17.2 */
export const projectSortSchema = z
  .enum(["newest", "oldest", "featured", "most_viewed", "alphabetical"])
  .default("newest");
export type ProjectSort = z.infer<typeof projectSortSchema>;

/** Public list/filter query. §17.4 */
export const listProjectsQuerySchema = paginationQuerySchema.extend({
  search: z.string().trim().optional(),
  category: z.string().optional(), // slug
  tag: z.string().optional(), // slug
  technology: z.string().optional(),
  sort: projectSortSchema,
});
export type ListProjectsQuery = z.infer<typeof listProjectsQuerySchema>;

/** Admin list query — additionally filterable by status. §14.3 */
export const adminListProjectsQuerySchema = listProjectsQuerySchema.extend({
  status: projectStatusSchema.optional(),
});
export type AdminListProjectsQuery = z.infer<typeof adminListProjectsQuerySchema>;
