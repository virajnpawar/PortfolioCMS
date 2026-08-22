"use client";

import { useProjectAnalytics } from "@/hooks/use-analytics";
import { StatCard } from "./stat-card";
import { ViewsChart } from "./views-chart";

/** Compact per-project analytics block for the project edit page. */
export function ProjectStatsSection({ projectId }: { projectId: string }) {
  const { data, isLoading, isError } = useProjectAnalytics(projectId);

  if (isLoading) {
    return <p className="text-body-sm text-ink-muted">Loading stats…</p>;
  }
  if (isError || !data) {
    return <p className="text-body-sm text-accent-orange">Couldn't load analytics.</p>;
  }

  return (
    <div className="flex flex-col gap-md">
      <div className="grid gap-md sm:grid-cols-3">
        <StatCard label="Views" value={data.totalViews} hint="bot-filtered, 30-min dedup" />
        <StatCard label="Unique visitors" value={data.totalUniqueVisitors} />
        <StatCard label="Events" value={data.totalEvents} hint="link clicks & downloads" />
      </div>
      <ViewsChart data={data.dailyViews} height={200} />
    </div>
  );
}
