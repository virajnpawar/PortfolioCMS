"use client";

import { useAnalyticsOverview } from "@/hooks/use-analytics";
import { StatCard, ViewsChart, TopProjectsTable } from "@/components/admin/analytics";
import GridLoader from "@/components/smoothui/grid-loader";

/** Site-wide analytics dashboard (§14.4). Shell + auth come from the admin layout. */
export default function AnalyticsPage() {
  const { data, isLoading, isError, error } = useAnalyticsOverview();

  return (
    <main className="mx-auto flex max-w-content flex-col gap-xl p-xxl">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">Analytics</h1>

      {isLoading && <GridLoader color="var(--foreground)" />}
      {isError && (
        <p className="text-sm text-destructive">{(error as Error).message}</p>
      )}

      {data && (
        <>
          <div className="grid gap-md sm:grid-cols-3">
            <StatCard label="Total views" value={data.totalViews} hint="all time, bot-filtered" />
            <StatCard label="Unique visitors" value={data.totalUniqueVisitors} hint="distinct sessions" />
            <StatCard label="Events" value={data.totalEvents} hint="link clicks & downloads" />
          </div>

          <section>
            <h2 className="mb-sm text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Views · last 30 days
            </h2>
            <ViewsChart data={data.dailyViews} />
          </section>

          <section>
            <h2 className="mb-sm text-xs font-medium uppercase tracking-wide text-muted-foreground">
              Top projects
            </h2>
            <TopProjectsTable projects={data.topProjects} />
          </section>
        </>
      )}
    </main>
  );
}
