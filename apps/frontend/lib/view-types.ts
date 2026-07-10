import type { Block, ProjectStatus } from "@portfolio/shared-types";

/** Reference shape for a category/tag as embedded in a project response. */
export interface TaxonomyRef {
  id: string;
  name: string;
  slug: string;
}

/** Media summary embedded in project responses (no BigInt sizeBytes). */
export interface MediaRef {
  id: string;
  url: string;
  thumbnailUrl: string | null;
  altText: string | null;
  width: number | null;
  height: number | null;
}

/** The flat project shape the API returns (see backend projects.mapper). */
export interface ProjectView {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  status: ProjectStatus;
  isFeatured: boolean;
  isPrivate: boolean;
  featuredImage: MediaRef | null;
  client: string | null;
  projectType: string | null;
  projectUrl: string | null;
  githubUrl: string | null;
  technologies: string[];
  readingTimeMinutes: number | null;
  viewCount: number;
  publishDate: string | null;
  seoTitle: string | null;
  seoDescription: string | null;
  isIndexed: boolean;
  inSitemap: boolean;
  categories: TaxonomyRef[];
  tags: TaxonomyRef[];
  blocks?: Block[];
  createdAt: string;
  updatedAt: string;
}

export interface CategoryView extends TaxonomyRef {
  description: string | null;
  projectCount: number;
}

export interface TagView extends TaxonomyRef {
  projectCount: number;
}
