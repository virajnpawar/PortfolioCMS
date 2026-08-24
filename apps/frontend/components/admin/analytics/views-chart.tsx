"use client";

import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { DailyView } from "@portfolio/shared-types";
import { useSeriesTheme } from "./use-series-color";

/** "2026-08-22" → "Aug 22" (UTC so the UTC-day grouping in the API isn't shifted). */
function formatDay(iso: string): string {
  return new Date(`${iso}T00:00:00Z`).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

type TooltipEntry = { payload?: { date: string; count: number } };

/** Tooltip box on the card surface; values in text tokens, never the series color. */
function ChartTooltip({ active, payload }: { active?: boolean; payload?: TooltipEntry[] }) {
  if (!active || !payload?.[0]?.payload) return null;
  const { date, count } = payload[0].payload;
  return (
    <div className="rounded-md border border-border bg-card px-sm py-xs shadow-lift">
      <p className="text-caption font-medium text-foreground">{formatDay(date)}</p>
      <p className="text-caption text-ink-muted">
        {count.toLocaleString("en-US")} view{count === 1 ? "" : "s"}
      </p>
    </div>
  );
}

/**
 * Single-series daily-views trend. One series → no legend (the section title
 * names it); line 2px round-capped, area wash ~10%, hairline solid grid,
 * crosshair+tooltip hover layer, and a collapsible table view for a11y.
 */
export function ViewsChart({ data, height = 260 }: { data: DailyView[]; height?: number }) {
  const { series, isDark, mounted } = useSeriesTheme();

  if (!mounted) return <div style={{ height }} className="rounded-xl border border-border bg-card" />;
  if (!data.length) {
    return (
      <p style={{ height }} className="flex items-center justify-center rounded-xl border border-border bg-card text-sm text-muted-foreground">
        No views recorded yet.
      </p>
    );
  }

  // Recessive one-step-off-surface grids + muted ink ticks per theme.
  const grid = isDark ? "#33312e" : "#e6e6e6";
  const tick = { fill: isDark ? "#a39e98" : "#615d59", fontSize: 12 };
  const surfaceRing = isDark ? "#191817" : "#ffffff";

  return (
    <figure className="m-0">
      <ResponsiveContainer width="100%" height={height}>
        <AreaChart data={data} margin={{ top: 8, right: 8, bottom: 0, left: -16 }}>
          <CartesianGrid vertical={false} stroke={grid} strokeWidth={1} />
          <XAxis
            dataKey="date"
            tickFormatter={formatDay}
            tickLine={false}
            axisLine={{ stroke: grid }}
            tick={tick}
            minTickGap={48}
          />
          <YAxis allowDecimals={false} tickLine={false} axisLine={false} tick={tick} width={40} />
          <Tooltip cursor={{ stroke: series ?? "currentColor", strokeWidth: 1 }} content={<ChartTooltip />} />
          <Area
            type="monotone"
            dataKey="count"
            name="Views"
            stroke={series}
            strokeWidth={2}
            strokeLinecap="round"
            strokeLinejoin="round"
            fill={series}
            fillOpacity={0.1}
            dot={false}
            activeDot={{ r: 4, strokeWidth: 2, stroke: surfaceRing }}
            isAnimationActive={false}
          />
        </AreaChart>
      </ResponsiveContainer>

      <details className="mt-xs">
        <summary className="cursor-pointer text-xs text-primary">View as table</summary>
        <table className="mt-xs w-full max-w-60 text-xs">
          <thead>
            <tr className="text-left text-muted-foreground">
              <th scope="col" className="py-xxs font-medium">Date</th>
              <th scope="col" className="py-xxs text-right font-medium">Views</th>
            </tr>
          </thead>
          <tbody>
            {data.map((d) => (
              <tr key={d.date}>
                <td className="py-xxs text-muted-foreground">{formatDay(d.date)}</td>
                <td className="py-xxs text-right tabular-nums text-foreground">{d.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </figure>
  );
}
