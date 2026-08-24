"use client";

import { useState } from "react";
import Link from "next/link";
import type { ProjectSort, ProjectStatus } from "@portfolio/shared-types";
import {
  useAdminProjects,
  useDeleteProject,
  useDuplicateProject,
  useSetProjectStatus,
} from "@/hooks/use-projects";
import { cn } from "@/lib/utils";

const STATUS_TABS: Array<{ value: ProjectStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "hidden", label: "Hidden" },
  { value: "archived", label: "Archived" },
];

const STATUS_BADGE: Record<ProjectStatus, string> = {
  draft: "bg-ink-faint/20 text-ink-muted",
  published: "bg-primary/10 text-primary",
  hidden: "bg-accent-orange/15 text-accent-orange",
  archived: "bg-foreground/10 text-muted",
};

export default function AdminProjectsPage() {
  const [tab, setTab] = useState<ProjectStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ProjectSort>("newest");

  const { data, isLoading, isError, error } = useAdminProjects({
    status: tab === "all" ? undefined : tab,
    search: search || undefined,
    sort,
    limit: 12,
  });

  const del = useDeleteProject();
  const dup = useDuplicateProject();
  const setStatus = useSetProjectStatus();

  return (
    <main className="mx-auto max-w-content p-xxl">
      <div className="mb-lg flex items-center justify-between">
        <h1 className="font-display text-heading-1 text-foreground">Projects</h1>
        <Link
          href="/admin/projects/new"
          className="rounded-md bg-primary px-lg py-sm text-button text-white hover:bg-primary-active"
        >
          + Add Project
        </Link>
      </div>

      {/* Filter chips */}
      <div className="mb-md flex flex-wrap gap-xs">
        {STATUS_TABS.map((t) => (
          <button
            key={t.value}
            onClick={() => setTab(t.value)}
            className={cn(
              "rounded-full px-md py-xxs text-body-sm transition-colors",
              tab === t.value
                ? "bg-primary text-white"
                : "border border-border text-muted hover:text-foreground",
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Search + sort */}
      <div className="mb-lg flex flex-wrap gap-sm">
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, client, tech…"
          className="min-w-64 flex-1 rounded-xs border border-border bg-card px-sm py-xs text-body-sm text-foreground outline-hidden focus:border-primary"
        />
        <select
          value={sort}
          onChange={(e) => setSort(e.target.value as ProjectSort)}
          className="rounded-xs border border-border bg-card px-sm py-xs text-body-sm text-foreground"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="most_viewed">Most viewed</option>
          <option value="alphabetical">A–Z</option>
          <option value="featured">Featured</option>
        </select>
      </div>

      {isLoading && <p className="text-body-md text-muted">Loading projects…</p>}
      {isError && (
        <p className="text-body-md text-accent-orange">
          {(error as Error)?.message ?? "Failed to load projects."}
        </p>
      )}

      {data && data.data.length === 0 && (
        <div className="rounded-lg border border-border bg-card p-xxl text-center">
          <p className="text-body-md text-muted">No projects yet.</p>
          <Link href="/admin/projects/new" className="mt-sm inline-block text-link underline">
            Create your first project
          </Link>
        </div>
      )}

      {data && data.data.length > 0 && (
        <div className="overflow-hidden rounded-lg border border-border">
          <table className="w-full border-collapse bg-card text-left">
            <thead>
              <tr className="border-b border-border text-caption uppercase tracking-wide text-ink-muted">
                <th className="px-md py-sm font-semibold">Title</th>
                <th className="px-md py-sm font-semibold">Status</th>
                <th className="px-md py-sm font-semibold">Views</th>
                <th className="px-md py-sm font-semibold">Updated</th>
                <th className="px-md py-sm text-right font-semibold">Actions</th>
              </tr>
            </thead>
            <tbody>
              {data.data.map((p) => (
                <tr key={p.id} className="border-b border-border text-body-sm">
                  <td className="px-md py-sm">
                    <Link href={`/admin/projects/${p.id}/edit`} className="font-medium text-foreground hover:text-primary">
                      {p.title}
                    </Link>
                    {p.isFeatured && <span className="ml-xs text-caption text-accent-pink">★</span>}
                  </td>
                  <td className="px-md py-sm">
                    <span className={cn("rounded-full px-sm py-xxs text-caption", STATUS_BADGE[p.status])}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-md py-sm text-muted">{p.viewCount}</td>
                  <td className="px-md py-sm text-muted">
                    {new Date(p.updatedAt).toLocaleDateString()}
                  </td>
                  <td className="px-md py-sm text-right">
                    <div className="flex justify-end gap-sm text-caption">
                      {p.status !== "published" ? (
                        <button
                          onClick={() => setStatus.mutate({ id: p.id, status: "published" })}
                          className="text-primary hover:underline"
                        >
                          Publish
                        </button>
                      ) : (
                        <button
                          onClick={() => setStatus.mutate({ id: p.id, status: "hidden" })}
                          className="text-muted hover:underline"
                        >
                          Hide
                        </button>
                      )}
                      <button onClick={() => dup.mutate(p.id)} className="text-muted hover:underline">
                        Duplicate
                      </button>
                      <button
                        onClick={() => {
                          if (confirm(`Delete "${p.title}"? This cannot be undone.`)) del.mutate(p.id);
                        }}
                        className="text-accent-orange hover:underline"
                      >
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {data && data.meta.totalPages > 1 && (
        <p className="mt-md text-caption text-muted">
          Page {data.meta.page} of {data.meta.totalPages} · {data.meta.total} total
        </p>
      )}
    </main>
  );
}
