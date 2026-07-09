import type {
  CreateCategoryInput,
  CreateTagInput,
  UpdateCategoryInput,
  UpdateTagInput,
} from "@portfolio/shared-types";
import { prisma } from "../../lib/prisma.js";
import { Errors } from "../../lib/errors.js";
import { slugify } from "../../utils/slugify.js";

async function uniqueCategorySlug(base: string, excludeId?: string): Promise<string> {
  const root = slugify(base) || "category";
  let candidate = root;
  let n = 1;
  for (;;) {
    const found = await prisma.category.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!found || found.id === excludeId) return candidate;
    candidate = `${root}-${(n += 1)}`;
  }
}

async function uniqueTagSlug(base: string, excludeId?: string): Promise<string> {
  const root = slugify(base) || "tag";
  let candidate = root;
  let n = 1;
  for (;;) {
    const found = await prisma.tag.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!found || found.id === excludeId) return candidate;
    candidate = `${root}-${(n += 1)}`;
  }
}

export const taxonomyService = {
  async listCategories() {
    const rows = await prisma.category.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { projects: true } } },
    });
    return rows.map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      projectCount: c._count.projects,
    }));
  },

  async createCategory(input: CreateCategoryInput) {
    const slug = await uniqueCategorySlug(input.slug ?? input.name);
    return prisma.category.create({
      data: { name: input.name, slug, description: input.description },
    });
  },

  async updateCategory(id: string, input: UpdateCategoryInput) {
    const existing = await prisma.category.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw Errors.notFound("Category");
    const data: { name?: string; description?: string; slug?: string } = {
      name: input.name,
      description: input.description,
    };
    if (input.slug ?? input.name) data.slug = await uniqueCategorySlug(input.slug ?? input.name!, id);
    return prisma.category.update({ where: { id }, data });
  },

  async deleteCategory(id: string) {
    const existing = await prisma.category.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw Errors.notFound("Category");
    await prisma.category.delete({ where: { id } });
  },

  async listTags() {
    const rows = await prisma.tag.findMany({
      orderBy: { name: "asc" },
      include: { _count: { select: { projects: true } } },
    });
    return rows.map((t) => ({ id: t.id, name: t.name, slug: t.slug, projectCount: t._count.projects }));
  },

  async createTag(input: CreateTagInput) {
    const slug = await uniqueTagSlug(input.slug ?? input.name);
    return prisma.tag.create({ data: { name: input.name, slug } });
  },

  async updateTag(id: string, input: UpdateTagInput) {
    const existing = await prisma.tag.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw Errors.notFound("Tag");
    const data: { name?: string; slug?: string } = { name: input.name };
    if (input.slug ?? input.name) data.slug = await uniqueTagSlug(input.slug ?? input.name!, id);
    return prisma.tag.update({ where: { id }, data });
  },

  async deleteTag(id: string) {
    const existing = await prisma.tag.findUnique({ where: { id }, select: { id: true } });
    if (!existing) throw Errors.notFound("Tag");
    await prisma.tag.delete({ where: { id } });
  },
};
