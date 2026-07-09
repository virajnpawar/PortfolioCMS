/**
 * Flattens the Prisma project row into the flat wire shape the frontend expects.
 *
 * M:N is now a direct relation array (no join table): `categories`/`tags` are
 * arrays of Category/Tag docs, so we select their {id,name,slug} directly and
 * pass them through. `featuredImageSelect` excludes heavy fields (incl.
 * `media.sizeBytes`) on these paths.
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
  categories: { select: { id: true, name: true, slug: true } },
  tags: { select: { id: true, name: true, slug: true } },
} as const;

type ProjectRow = {
  categories: { id: string; name: string; slug: string }[];
  tags: { id: string; name: string; slug: string }[];
  [key: string]: unknown;
};

export function toProjectDTO<T extends ProjectRow>(row: T) {
  const { categories, tags, ...rest } = row;
  // categories/tags are already {id,name,slug}[] from the select above — keep
  // the DTO output identical to the pre-Mongo shape so the frontend is untouched.
  return {
    ...rest,
    categories,
    tags,
  };
}
