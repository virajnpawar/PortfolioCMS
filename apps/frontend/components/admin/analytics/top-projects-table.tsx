"use client";

import Link from "next/link";
import type { TopProject } from "@portfolio/shared-types";

/**
 * Top projects by views. One measure across nominal categories → every bar
 * wears the same slot-1 hue (never colored by value); exact counts printed
 * beside each bar carry the values.
 */
export function TopProjectsTable({ projects }: { projects: TopProject[] }) {
  if (!projects.length) {
    return <p className="text-body-sm text-ink-muted">No projects yet.</p>;
  }

  const max = Math.max(...projects.map((p) => p.viewCount), 1);

  return (
    <table className="w-full text-body-sm">
      <thead>
        <tr className="text-left text-caption text-ink-muted">
          <th scope="col" className="py-xs font-medium">Project</th>
          <th scope="col" className="py-xs text-right font-medium">Views</th>
        </tr>
      </thead>
      <tbody>
        {projects.map((p) => (
          <tr key={p.id} className="border-t border-border">
            <td className="py-xs pr-md">
              <Link href={`/projects/${p.slug}`} target="_blank" className="text-link hover:underline">
                {p.title}
              </Link>
            </td>
            <td className="py-xs">
              <div className="flex items-center justify-end gap-sm">
                <div
                  aria-hidden
                  className="h-1 rounded-full bg-primary/25"
                  style={{ width: `${Math.max((p.viewCount / max) * 80, p.viewCount > 0 ? 4 : 0)}px` }}
                />
                <span className="min-w-10 text-right tabular-nums text-foreground">
                  {p.viewCount.toLocaleString("en-US")}
                </span>
              </div>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
