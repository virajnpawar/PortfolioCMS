import type {
  AdminListProjectsQuery,
  CreateProjectInput,
  PaginatedResponse,
  ProjectStatus,
  UpdateProjectInput,
} from "@portfolio/shared-types";
import { apiFetch } from "./api";
import type { CategoryView, ProjectView, TagView } from "./view-types";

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
