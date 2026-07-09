import type {
  AdminListProjectsQuery,
  ApiError,
  CreateProjectInput,
  Media,
  PaginatedResponse,
  ProjectStatus,
  UpdateProjectInput,
} from "@portfolio/shared-types";
import { apiFetch } from "./api";
import type { CategoryView, ProjectView, TagView } from "./view-types";

const MEDIA_BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

function toQueryString(query: Partial<AdminListProjectsQuery>): string {
  const params = new URLSearchParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== "") params.set(key, String(value));
  }
  const s = params.toString();
  return s ? `?${s}` : "";
}

export const projectsApi = {
  listAdmin: (query: Partial<AdminListProjectsQuery>) =>
    apiFetch<PaginatedResponse<ProjectView>>(`/admin/projects${toQueryString(query)}`),

  get: (id: string) => apiFetch<{ data: ProjectView }>(`/admin/projects/${id}`).then((r) => r.data),

  create: (input: CreateProjectInput) =>
    apiFetch<{ data: ProjectView }>(`/admin/projects`, {
      method: "POST",
      body: JSON.stringify(input),
    }).then((r) => r.data),

  update: (id: string, input: UpdateProjectInput) =>
    apiFetch<{ data: ProjectView }>(`/admin/projects/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }).then((r) => r.data),

  setStatus: (id: string, status: ProjectStatus) =>
    apiFetch<{ data: ProjectView }>(`/admin/projects/${id}/status`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    }).then((r) => r.data),

  duplicate: (id: string) =>
    apiFetch<{ data: ProjectView }>(`/admin/projects/${id}/duplicate`, { method: "POST" }).then(
      (r) => r.data,
    ),

  remove: (id: string) => apiFetch<void>(`/admin/projects/${id}`, { method: "DELETE" }),
};

export const taxonomyApi = {
  listCategories: () => apiFetch<{ data: CategoryView[] }>(`/categories`).then((r) => r.data),
  listTags: () => apiFetch<{ data: TagView[] }>(`/tags`).then((r) => r.data),
};

/** Cloudinary-backed media (multipart). §16.6 / B4. */
export const mediaApi = {
  async upload(file: File): Promise<Media> {
    const form = new FormData();
    form.append("file", file);
    const res = await fetch(`${MEDIA_BASE}/api/v1/admin/media`, {
      method: "POST",
      credentials: "include",
      body: form,
    });
    const json: unknown = await res.json().catch(() => null);
    if (!res.ok) {
      const err = json as ApiError | null;
      throw new Error(err?.error?.message ?? `Upload failed (${res.status})`);
    }
    return (json as { data: Media }).data;
  },
  remove: (id: string) => apiFetch<void>(`/admin/media/${id}`, { method: "DELETE" }),
};
