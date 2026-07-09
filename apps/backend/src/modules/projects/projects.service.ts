import { Prisma } from "@prisma/client";
import type {
  AdminListProjectsQuery,
  CreateProjectInput,
  ListProjectsQuery,
  PaginatedResponse,
  ProjectSort,
  ProjectStatus,
  UpdateProjectInput,
} from "@portfolio/shared-types";
import { prisma } from "../../lib/prisma.js";
import { Errors } from "../../lib/errors.js";
import { slugify } from "../../utils/slugify.js";
import { projectInclude, toProjectDTO } from "./projects.mapper.js";

/** Generate a slug unique across `projects`, appending -2, -3… on collision. §15.2 */
async function uniqueSlug(base: string, excludeId?: string): Promise<string> {
  const root = slugify(base) || "project";
  let candidate = root;
  let n = 1;
  for (;;) {
    const existing = await prisma.project.findUnique({ where: { slug: candidate }, select: { id: true } });
    if (!existing || existing.id === excludeId) return candidate;
    n += 1;
    candidate = `${root}-${n}`;
  }
}

function buildWhere(
  query: ListProjectsQuery | AdminListProjectsQuery,
  adminView: boolean,
): Prisma.ProjectWhereInput {
  const where: Prisma.ProjectWhereInput = {};

  if (adminView) {
    if ("status" in query && query.status) where.status = query.status;
  } else {
    where.status = "published";
    where.isPrivate = false;
  }

  if (query.search) {
    where.OR = [
      { title: { contains: query.search, mode: "insensitive" } },
      { excerpt: { contains: query.search, mode: "insensitive" } },
      { client: { contains: query.search, mode: "insensitive" } },
      { technologies: { has: query.search } },
    ];
  }
  if (query.category) where.categories = { some: { category: { slug: query.category } } };
  if (query.tag) where.tags = { some: { tag: { slug: query.tag } } };
  if (query.technology) where.technologies = { has: query.technology };

  return where;
}

function buildOrderBy(sort: ProjectSort): Prisma.ProjectOrderByWithRelationInput | Prisma.ProjectOrderByWithRelationInput[] {
  switch (sort) {
    case "oldest":
      return { createdAt: "asc" };
    case "featured":
      return [{ isFeatured: "desc" }, { publishDate: "desc" }, { createdAt: "desc" }];
    case "most_viewed":
      return { viewCount: "desc" };
    case "alphabetical":
      return { title: "asc" };
    case "newest":
    default:
      return { createdAt: "desc" };
  }
}

async function list(
  query: ListProjectsQuery | AdminListProjectsQuery,
  adminView: boolean,
): Promise<PaginatedResponse<unknown>> {
  const where = buildWhere(query, adminView);
  const { page, limit } = query;

  const [rows, total] = await Promise.all([
    prisma.project.findMany({
      where,
      include: projectInclude,
      orderBy: buildOrderBy(query.sort),
      skip: (page - 1) * limit,
      take: limit,
    }),
    prisma.project.count({ where }),
  ]);

  return {
    data: rows.map(toProjectDTO),
    meta: { page, limit, total, totalPages: Math.max(1, Math.ceil(total / limit)) },
  };
}

async function getBySlugPublic(slug: string) {
  const row = await prisma.project.findFirst({
    where: { slug, status: "published", isPrivate: false },
    include: projectInclude,
  });
  if (!row) throw Errors.notFound("Project");
  return toProjectDTO(row);
}

async function getByIdAdmin(id: string) {
  const row = await prisma.project.findUnique({ where: { id }, include: projectInclude });
  if (!row) throw Errors.notFound("Project");
  return toProjectDTO(row);
}

async function getRelated(slug: string, take = 3) {
  const project = await prisma.project.findFirst({
    where: { slug, status: "published", isPrivate: false },
    include: { categories: true, tags: true },
  });
  if (!project) throw Errors.notFound("Project");

  const categoryIds = project.categories.map((c) => c.categoryId);
  const tagIds = project.tags.map((t) => t.tagId);

  const rows = await prisma.project.findMany({
    where: {
      status: "published",
      isPrivate: false,
      id: { not: project.id },
      OR: [
        { categories: { some: { categoryId: { in: categoryIds } } } },
        { tags: { some: { tagId: { in: tagIds } } } },
      ],
    },
    include: projectInclude,
    take,
    orderBy: { publishDate: "desc" },
  });
  return rows.map(toProjectDTO);
}

async function create(input: CreateProjectInput, adminId: string) {
  const slug = await uniqueSlug(input.title);
  const row = await prisma.project.create({
    data: {
      title: input.title,
      slug,
      excerpt: input.excerpt,
      client: input.client,
      projectType: input.projectType,
      technologies: input.technologies,
      createdById: adminId,
      categories: { create: input.categoryIds.map((categoryId) => ({ categoryId })) },
      tags: { create: input.tagIds.map((tagId) => ({ tagId })) },
    },
    include: projectInclude,
  });
  return toProjectDTO(row);
}

async function update(id: string, input: UpdateProjectInput) {
  const existing = await prisma.project.findUnique({ where: { id }, select: { id: true, slug: true } });
  if (!existing) throw Errors.notFound("Project");

  const { categoryIds, tagIds, slug, estimatedCompletionDate, publishDate, colorPalette, ...rest } = input;

  const data: Prisma.ProjectUpdateInput = { ...rest };
  if (slug !== undefined) data.slug = await uniqueSlug(slug, id);
  // colorPalette is a nullable Json column: clearing it stores SQL NULL (DbNull),
  // matching duplicate()'s handling. A literal null isn't assignable here.
  if (colorPalette !== undefined) data.colorPalette = colorPalette ?? Prisma.DbNull;
  if (estimatedCompletionDate !== undefined)
    data.estimatedCompletionDate = estimatedCompletionDate ? new Date(estimatedCompletionDate) : null;
  if (publishDate !== undefined) data.publishDate = publishDate ? new Date(publishDate) : null;

  // Reset join rows only when the caller explicitly sends the arrays.
  if (categoryIds) {
    data.categories = { deleteMany: {}, create: categoryIds.map((categoryId) => ({ categoryId })) };
  }
  if (tagIds) {
    data.tags = { deleteMany: {}, create: tagIds.map((tagId) => ({ tagId })) };
  }

  const row = await prisma.project.update({ where: { id }, data, include: projectInclude });
  return toProjectDTO(row);
}

async function setStatus(id: string, status: ProjectStatus) {
  const existing = await prisma.project.findUnique({
    where: { id },
    select: { id: true, publishDate: true },
  });
  if (!existing) throw Errors.notFound("Project");

  const data: Prisma.ProjectUpdateInput = { status };
  // Stamp publishDate the first time a project goes live.
  if (status === "published" && !existing.publishDate) data.publishDate = new Date();

  const row = await prisma.project.update({ where: { id }, data, include: projectInclude });
  return toProjectDTO(row);
}

async function remove(id: string) {
  const existing = await prisma.project.findUnique({ where: { id }, select: { id: true } });
  if (!existing) throw Errors.notFound("Project");
  await prisma.project.delete({ where: { id } });
}

async function duplicate(id: string, adminId: string) {
  const src = await prisma.project.findUnique({
    where: { id },
    include: { categories: true, tags: true },
  });
  if (!src) throw Errors.notFound("Project");

  const slug = await uniqueSlug(`${src.title}-copy`);
  const row = await prisma.project.create({
    data: {
      title: `${src.title} (Copy)`,
      slug,
      excerpt: src.excerpt,
      status: "draft",
      isFeatured: false,
      isPrivate: src.isPrivate,
      featuredImageId: src.featuredImageId,
      ogImageId: src.ogImageId,
      projectUrl: src.projectUrl,
      githubUrl: src.githubUrl,
      client: src.client,
      projectType: src.projectType,
      technologies: src.technologies,
      colorPalette: src.colorPalette ?? Prisma.DbNull,
      fontsUsed: src.fontsUsed,
      readingTimeMinutes: src.readingTimeMinutes,
      seoTitle: src.seoTitle,
      seoDescription: src.seoDescription,
      createdById: adminId,
      categories: { create: src.categories.map((c) => ({ categoryId: c.categoryId })) },
      tags: { create: src.tags.map((t) => ({ tagId: t.tagId })) },
    },
    include: projectInclude,
  });
  // Content blocks are copied in Phase 2 when they exist.
  return toProjectDTO(row);
}

export const projectsService = {
  list,
  getBySlugPublic,
  getByIdAdmin,
  getRelated,
  create,
  update,
  setStatus,
  remove,
  duplicate,
};
