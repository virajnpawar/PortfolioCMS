"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { Block } from "@portfolio/shared-types";
import { blocksApi } from "@/lib/blocks-api";

const keys = { detail: (id: string) => ["blocks", id] as const };

export function useProjectBlocks(projectId: string) {
  return useQuery({
    queryKey: keys.detail(projectId),
    queryFn: () => blocksApi.get(projectId),
    enabled: Boolean(projectId),
  });
}

export function useSaveBlocks(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (blocks: Block[]) => blocksApi.save(projectId, blocks),
    // Server re-sequences positions + sanitizes — adopt its canonical array.
    onSuccess: (data) => qc.setQueryData(keys.detail(projectId), data),
  });
}
