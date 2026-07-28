import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { BlockRenderer } from "@/components/projects/block-renderer";
import type { ProjectView } from "@/lib/view-types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";

type Params = Promise<{ token: string }>;

/**
 * Resolve a share token against the public endpoint.
 * Never cached: share links are sensitive and must reflect real-time status.
 */
async function resolveSharedProject(token: string): Promise<ProjectView | null> {
  try {
    const res = await fetch(`${BASE}/api/v1/shared/${token}`, { cache: "no-store" });
    if (!res.ok) return null;
    const json: { data: ProjectView } | null = await res.json().catch(() => null);
    return json?.data ?? null;
  } catch {
    return null;
  }
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { token } = await params;
  const project = await resolveSharedProject(token);
  if (!project) return { title: "Not found" };

  return {
    title: project.seoTitle || project.title,
    description: project.seoDescription ?? project.excerpt ?? undefined,
    robots: { index: false, follow: false },
  };
}

export default async function SharedProjectPage({ params }: { params: Params }) {
  const { token } = await params;
  const project = await resolveSharedProject(token);

  if (!project) notFound();

  return (
    <main className="mx-auto max-w-content px-md py-xxl">
      <header className="mb-lg">
        <p className="text-caption text-ink-muted">Shared project</p>
        <h1 className="font-display text-display-2 text-foreground">{project.title}</h1>
        <p className="mt-sm text-body-sm text-ink-muted">
          {[project.client, project.projectType, project.readingTimeMinutes && `${project.readingTimeMinutes} min read`]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </header>

      <div className="grid grid-cols-1 gap-xl lg:grid-cols-[1fr_260px]">
        <article className="flex flex-col gap-md">
          {project.featuredImage && (
            <img
              src={project.featuredImage.url}
              alt={project.featuredImage.altText ?? project.title}
              className="w-full rounded-lg border border-border"
            />
          )}
          {project.excerpt && <p className="text-body-md text-foreground">{project.excerpt}</p>}

          {project.blocks && project.blocks.length > 0 && <BlockRenderer blocks={project.blocks} />}
        </article>

        <aside className="flex flex-col gap-md">
          {project.technologies.length > 0 && (
            <section>
              <h2 className="mb-xs text-eyebrow uppercase text-ink-muted">Tech Stack</h2>
              <div className="flex flex-wrap gap-xs">
                {project.technologies.map((t) => (
                  <span key={t} className="rounded-full border border-border px-sm py-px text-caption text-foreground">
                    {t}
                  </span>
                ))}
              </div>
            </section>
          )}

          <div className="flex flex-col gap-xs">
            {project.projectUrl && (
              <a
                href={project.projectUrl}
                className="rounded-md bg-primary px-md py-xs text-center text-button text-white hover:bg-primary-active"
              >
                View Live
              </a>
            )}
            {project.githubUrl && (
              <a
                href={project.githubUrl}
                className="rounded-md border border-border px-md py-xs text-center text-button text-foreground"
              >
                GitHub
              </a>
            )}
          </div>
        </aside>
      </div>
    </main>
  );
}
