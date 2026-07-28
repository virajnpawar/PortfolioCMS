"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type { CreateShareLinkInput, UpdateShareLinkInput } from "@portfolio/shared-types";
import { shareLinksApi } from "@/lib/share-links-api";

const keys = {
  list: (projectId: string) => ["share-links", projectId] as const,
};

export function useProjectShareLinks(projectId: string) {
  return useQuery({
    queryKey: keys.list(projectId),
    queryFn: () => shareLinksApi.list(projectId),
    enabled: Boolean(projectId),
  });
}

export function useCreateShareLink(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateShareLinkInput) => shareLinksApi.create(projectId, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.list(projectId) }),
  });
}

export function useUpdateShareLink(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: string; input: UpdateShareLinkInput }) =>
      shareLinksApi.update(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.list(projectId) }),
  });
}

export function useDeleteShareLink(projectId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => shareLinksApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.list(projectId) }),
  });
}
