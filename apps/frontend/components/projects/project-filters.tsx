"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import type { CategoryView } from "@/lib/view-types";

/** Filter/search/sort bar. Writes to URL query params for shareable filtered URLs. §17.2 */
export function ProjectFilters({ categories }: { categories: CategoryView[] }) {
  const router = useRouter();
  const params = useSearchParams();
  const [search, setSearch] = useState(params.get("search") ?? "");

  function apply(next: Record<string, string | undefined>) {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (v) sp.set(k, v);
      else sp.delete(k);
    }
    sp.delete("page"); // reset pagination on filter change
    router.push(`/projects?${sp.toString()}`);
  }

  const activeCategory = params.get("category") ?? "";
  const sort = params.get("sort") ?? "newest";

  return (
    <div className="mb-lg flex flex-col gap-sm">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          apply({ search: search || undefined });
        }}
        className="flex gap-sm"
      >
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search projects…"
          className="min-w-64 flex-1 rounded-xs border border-border bg-card px-sm py-xs text-body-sm text-foreground outline-hidden focus:border-primary"
        />
        <select
          value={sort}
          onChange={(e) => apply({ sort: e.target.value })}
          className="rounded-xs border border-border bg-card px-sm py-xs text-body-sm text-foreground"
        >
          <option value="newest">Newest</option>
          <option value="oldest">Oldest</option>
          <option value="featured">Featured</option>
        </select>
      </form>

      <div className="flex flex-wrap gap-xs">
        <button
          onClick={() => apply({ category: undefined })}
          className={
            "rounded-full px-md py-xxs text-body-sm " +
            (!activeCategory ? "bg-primary text-white" : "border border-border text-muted-foreground hover:text-foreground")
          }
        >
          All
        </button>
        {categories.map((c) => (
          <button
            key={c.id}
            onClick={() => apply({ category: c.slug })}
            className={
              "rounded-full px-md py-xxs text-body-sm " +
              (activeCategory === c.slug
                ? "bg-primary text-white"
                : "border border-border text-muted-foreground hover:text-foreground")
            }
          >
            {c.name}
            {typeof c.projectCount === "number" ? ` (${c.projectCount})` : ""}
          </button>
        ))}
      </div>
    </div>
  );
}
