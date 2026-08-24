import type { Metadata } from "next";
import Link from "next/link";
import { ProjectFilters } from "@/components/projects/project-filters";
import { ProjectGrid } from "@/components/projects/project-grid";
import { getCategories, getPublishedProjects } from "@/lib/public-api";

export const metadata: Metadata = {
  title: "Projects",
  description: "Browse case studies and selected work.",
};

type SearchParams = Promise<Record<string, string | undefined>>;

export default async function ProjectsPage({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const page = Number(sp.page ?? "1") || 1;

  const [projects, categories] = await Promise.all([
    getPublishedProjects({
      page,
      sort: sp.sort ?? "newest",
      category: sp.category,
      tag: sp.tag,
      technology: sp.technology,
      search: sp.search,
    }),
    getCategories(),
  ]);

  const { meta } = projects;

  return (
    <main className="mx-auto max-w-content px-md py-xxl">
      <h1 className="mb-lg font-display text-heading-1 text-foreground">Projects</h1>

      <ProjectFilters categories={categories} />
      <ProjectGrid projects={projects.data} />

      {meta.totalPages > 1 && (
        <nav className="mt-xl flex items-center justify-center gap-sm text-body-sm">
          {Array.from({ length: meta.totalPages }, (_, i) => i + 1).map((n) => {
            const sp2 = new URLSearchParams(sp as Record<string, string>);
            sp2.set("page", String(n));
            return (
              <Link
                key={n}
                href={`/projects?${sp2.toString()}`}
                className={
                  "rounded-md px-sm py-xxs " +
                  (n === meta.page ? "bg-primary text-white" : "border border-border text-muted-foreground")
                }
              >
                {n}
              </Link>
            );
          })}
        </nav>
      )}
    </main>
  );
}
