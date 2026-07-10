import type { Block, UpdateBlocksInput } from "@portfolio/shared-types";
import { apiFetch } from "./api";

/** Content-block autosave endpoints (mirror projects-api). §16.2 */
export const blocksApi = {
  get: (projectId: string) =>
    apiFetch<{ data: Block[] }>(`/admin/projects/${projectId}/blocks`).then((r) => r.data),

  save: (projectId: string, blocks: Block[]) =>
    apiFetch<{ data: Block[] }>(`/admin/projects/${projectId}/blocks`, {
      method: "PUT",
      body: JSON.stringify({ blocks } satisfies UpdateBlocksInput),
    }).then((r) => r.data),
};
