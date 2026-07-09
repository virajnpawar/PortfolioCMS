import { z } from "zod";
import { slugSchema } from "./project.js";

export const categorySchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: slugSchema,
  description: z.string().nullable().optional(),
  projectCount: z.number().int().nonnegative().optional(),
});
export type Category = z.infer<typeof categorySchema>;

export const tagSchema = z.object({
  id: z.string(),
  name: z.string(),
  slug: slugSchema,
  projectCount: z.number().int().nonnegative().optional(),
});
export type Tag = z.infer<typeof tagSchema>;

/** Slug is optional on create — derived from `name` server-side when omitted. */
export const createCategoryInputSchema = z.object({
  name: z.string().min(1, "Name is required."),
  slug: slugSchema.optional(),
  description: z.string().optional(),
});
export type CreateCategoryInput = z.infer<typeof createCategoryInputSchema>;

export const updateCategoryInputSchema = createCategoryInputSchema.partial();
export type UpdateCategoryInput = z.infer<typeof updateCategoryInputSchema>;

export const createTagInputSchema = z.object({
  name: z.string().min(1, "Name is required."),
  slug: slugSchema.optional(),
});
export type CreateTagInput = z.infer<typeof createTagInputSchema>;

export const updateTagInputSchema = createTagInputSchema.partial();
export type UpdateTagInput = z.infer<typeof updateTagInputSchema>;
