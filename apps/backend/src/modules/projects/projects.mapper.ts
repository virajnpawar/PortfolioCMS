/**
 * Flattens the Prisma project row (with join-table includes) into the flat wire
 * shape the frontend expects. Also keeps BigInt out of responses by never
 * selecting `media.sizeBytes` on these paths.
 */
export const featuredImageSelect = {
  id: true,
  url: true,
  thumbnailUrl: true,
  altText: true,
  width: true,
  height: true,
} as const;

export const projectInclude = {
  featuredImage: { select: featuredImageSelect },
  categories: { include: { category: { select: { id: true, name: true, slug: true } } } },
  tags: { include: { tag: { select: { id: true, name: true, slug: true } } } },
} as const;

type ProjectRow = {
  categories: { category: { id: string; name: string; slug: string } }[];
  tags: { tag: { id: string; name: string; slug: string } }[];
  [key: string]: unknown;
};

export function toProjectDTO<T extends ProjectRow>(row: T) {
  const { categories, tags, ...rest } = row;
  return {
    ...rest,
    categories: categories.map((c) => c.category),
    tags: tags.map((t) => t.tag),
  };
}
