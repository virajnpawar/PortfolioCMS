"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  AdminListProjectsQuery,
  CreateProjectInput,
  ProjectStatus,
  UpdateProjectInput,
} from "@portfolio/shared-types";
import { projectsApi, taxonomyApi, mediaApi } from "@/lib/projects-api";

const keys = {
  all: ["projects"] as const,
  list: (q: Partial<AdminListProjectsQuery>) => ["projects", "list", q] as const,
  detail: (id: string) => ["projects", "detail", id] as const,
};

export function useAdminProjects(query: Partial<AdminListProjectsQuery>) {
  return useQuery({
    queryKey: keys.list(query),
    queryFn: () => projectsApi.listAdmin(query),
  });
}

export function useProject(id: string) {
  return useQuery({
    queryKey: keys.detail(id),
    queryFn: () => projectsApi.get(id),
    enabled: Boolean(id),
  });
}

export function useCreateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateProjectInput) => projectsApi.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useUpdateProject(id: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: UpdateProjectInput) => projectsApi.update(id, input),
    onSuccess: () => {
      void qc.invalidateQueries({ queryKey: keys.all });
      void qc.invalidateQueries({ queryKey: keys.detail(id) });
    },
  });
}

export function useSetProjectStatus() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: ProjectStatus }) =>
      projectsApi.setStatus(id, status),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useDuplicateProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => projectsApi.duplicate(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useDeleteProject() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => projectsApi.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: keys.all }),
  });
}

export function useCategories() {
  return useQuery({ queryKey: ["categories"], queryFn: () => taxonomyApi.listCategories() });
}

export function useTags() {
  return useQuery({ queryKey: ["tags"], queryFn: () => taxonomyApi.listTags() });
}

export function useUploadMedia() {
  return useMutation({ mutationFn: (file: File) => mediaApi.upload(file) });
}
