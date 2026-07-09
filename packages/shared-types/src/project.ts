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
  z.object({ type: z.literal("image"), mediaId: z.string(), caption: z.string().optional(), alt: z.string().optional() }),
  z.object({ type: z.literal("gallery"), mediaIds: z.array(z.string()), layout: z.enum(["grid", "carousel"]) }),
  z.object({ type: z.literal("video"), source: z.enum(["upload", "youtube", "vimeo"]), urlOrMediaId: z.string() }),
  z.object({ type: z.literal("embed"), provider: z.enum(["youtube", "vimeo", "figma", "codepen", "spotify"]), url: z.string().url() }),
  z.object({ type: z.literal("code"), language: z.string(), code: z.string() }),
  z.object({ type: z.literal("quote"), text: z.string(), attribution: z.string().optional() }),
  z.object({ type: z.literal("divider"), style: z.enum(["solid", "dashed"]) }),
  z.object({ type: z.literal("button"), label: z.string(), url: z.string().url(), style: z.enum(["primary", "secondary"]) }),
  z.object({ type: z.literal("spacer"), heightPx: z.number().int().positive() }),
  z.object({ type: z.literal("custom_html"), html: z.string() }),
]);
export type BlockData = z.infer<typeof blockDataSchema>;

export const contentBlockSchema = z.object({
  id: z.string(),
  projectId: z.string(),
  type: blockTypeSchema,
  position: z.number().int().nonnegative(),
  data: blockDataSchema,
});
export type ContentBlock = z.infer<typeof contentBlockSchema>;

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
