"use client";

import { useQuery } from "@tanstack/react-query";
import { analyticsApi } from "@/lib/analytics-api";

const keys = {
  overview: ["analytics", "overview"] as const,
  project: (projectId: string) => ["analytics", "project", projectId] as const,
};

/** Site-wide analytics. staleTime mirrors the backend's 60s overview cache. */
export function useAnalyticsOverview() {
  return useQuery({
    queryKey: keys.overview,
    queryFn: analyticsApi.overview,
    staleTime: 30_000,
  });
}

export function useProjectAnalytics(projectId: string) {
  return useQuery({
    queryKey: keys.project(projectId),
    queryFn: () => analyticsApi.project(projectId),
    enabled: Boolean(projectId),
  });
}
