import type { CreateShareLinkInput, CreateShareLinkResult, ShareLinkDTO, UpdateShareLinkInput } from "@portfolio/shared-types";
import { apiFetch } from "./api";

/** Share-link admin endpoints. §7.3 */
export const shareLinksApi = {
  /** Create a new share link for a project. Returns the raw token (shown once). */
  create: (projectId: string, input: CreateShareLinkInput) =>
    apiFetch<{ data: CreateShareLinkResult }>(`/admin/projects/${projectId}/share-links`, {
      method: "POST",
      body: JSON.stringify(input),
    }).then((r) => r.data),

  /** List all share links for a project (metadata only — no tokens). */
  list: (projectId: string) =>
    apiFetch<{ data: ShareLinkDTO[] }>(`/admin/projects/${projectId}/share-links`).then((r) => r.data),

  /** Disable, enable, or regenerate a share link. */
  update: (id: string, input: UpdateShareLinkInput) =>
    apiFetch<{ data: CreateShareLinkResult }>(`/admin/share-links/${id}`, {
      method: "PATCH",
      body: JSON.stringify(input),
    }).then((r) => r.data),

  /** Delete a share link. */
  remove: (id: string) => apiFetch<void>(`/admin/share-links/${id}`, { method: "DELETE" }),
} as const;
