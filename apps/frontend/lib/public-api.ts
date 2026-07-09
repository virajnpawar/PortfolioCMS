import type { PaginatedResponse } from "@portfolio/shared-types";
import type { CategoryView, ProjectView } from "./view-types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

/**
 * Server-side fetch for public (unauthenticated) reads. Build-safe: any failure
 * (no backend during `next build`, network error, non-2xx) resolves to the
 * fallback so static generation never hard-fails. ISR revalidation per §9.2.
 */
async function safeGet<T>(path: string, fallback: T, revalidate = 60): Promise<T> {
  try {
    const res = await fetch(`${BASE}/api/v1${path}`, { next: { revalidate } });
    if (!res.ok) return fallback;
    return (await res.json()) as T;
  } catch {
    return fallback;
  }
}

const EMPTY_PAGE: PaginatedResponse<ProjectView> = {
  data: [],
  meta: { page: 1, limit: 12, total: 0, totalPages: 1 },
};

export interface PublicProjectQuery {
  page?: number;
  sort?: string;
  category?: string;
  tag?: string;
  technology?: string;
  search?: string;
}

export function getPublishedProjects(query: PublicProjectQuery): Promise<PaginatedResponse<ProjectView>> {
  const params = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) {
    if (v !== undefined && v !== null && v !== "") params.set(k, String(v));
  }
  const qs = params.toString();
  return safeGet<PaginatedResponse<ProjectView>>(`/projects${qs ? `?${qs}` : ""}`, EMPTY_PAGE);
}

export async function getProjectBySlug(slug: string): Promise<ProjectView | null> {
  const result = await safeGet<{ data: ProjectView } | null>(`/projects/${slug}`, null);
  return result?.data ?? null;
}

export async function getRelatedProjects(slug: string): Promise<ProjectView[]> {
  const result = await safeGet<{ data: ProjectView[] }>(`/projects/${slug}/related`, { data: [] });
  return result.data;
}

export async function getCategories(): Promise<CategoryView[]> {
  const result = await safeGet<{ data: CategoryView[] }>(`/categories`, { data: [] });
  return result.data;
}
