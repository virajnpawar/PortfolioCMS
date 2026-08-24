"use client";

import Link from "next/link";
import type { TopProject } from "@portfolio/shared-types";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

/**
 * Top projects by views. One measure across nominal categories → every bar
 * wears the same slot-1 hue (never colored by value); exact counts printed
 * beside each bar carry the values.
 */
export function TopProjectsTable({ projects }: { projects: TopProject[] }) {
  if (!projects.length) {
    return <p className="text-sm text-muted-foreground">No projects yet.</p>;
  }

  const max = Math.max(...projects.map((p) => p.viewCount), 1);

  return (
    <Table>
      <TableHeader>
        <TableRow className="hover:bg-transparent">
          <TableHead className="py-xs text-left">Project</TableHead>
          <TableHead className="py-xs text-right">Views</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        {projects.map((p) => (
          <TableRow key={p.id}>
            <TableCell className="py-xs pr-md">
              <Link href={`/projects/${p.slug}`} target="_blank" className="text-primary hover:underline">
                {p.title}
              </Link>
            </TableCell>
            <TableCell className="py-xs">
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
            </TableCell>
          </TableRow>
        ))}
      </TableBody>
    </Table>
  );
}
