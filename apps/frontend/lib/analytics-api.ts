import type { Overview, ProjectAnalytics } from "@portfolio/shared-types";
import { apiFetch } from "./api";

/** Analytics admin endpoints. §14.4 */
export const analyticsApi = {
  /** Site-wide totals, 30-day trend, top projects (60s server-side cache). */
  overview: () =>
    apiFetch<{ data: Overview }>("/admin/analytics/overview").then((r) => r.data),

  /** Per-project totals + 30-day trend. */
  project: (projectId: string) =>
    apiFetch<{ data: ProjectAnalytics }>(`/admin/analytics/projects/${projectId}`).then(
      (r) => r.data,
    ),
} as const;
