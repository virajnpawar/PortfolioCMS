import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProjectGrid } from "@/components/projects/project-grid";
import { BlockRenderer } from "@/components/projects/block-renderer";
import { TrackEventLink, TrackView } from "@/components/projects/track-view";
import { getProjectBySlug, getRelatedProjects } from "@/lib/public-api";

type Params = Promise<{ slug: string }>;

// On-demand ISR: pages render the first time they're requested, then cache.
export async function generateStaticParams() {
  return [];
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) return { title: "Not found" };
  return {
    title: project.title,
    description: project.excerpt ?? undefined,
  };
}

export default async function ProjectDetailPage({ params }: { params: Params }) {
  const { slug } = await params;
  const project = await getProjectBySlug(slug);
  if (!project) notFound();

  const related = await getRelatedProjects(slug);

  return (
    <main className="mx-auto max-w-content px-md py-xxl">
      <TrackView projectId={project.id} />
      <Link href="/projects" className="text-body-sm text-link hover:underline">
        ← Back to Projects
      </Link>

      <header className="mt-md">
        <h1 className="font-display text-display-2 text-foreground">{project.title}</h1>
        <p className="mt-sm text-body-sm text-ink-muted">
          {[project.client, project.projectType, project.readingTimeMinutes && `${project.readingTimeMinutes} min read`]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </header>

      <div className="mt-lg grid grid-cols-1 gap-xl lg:grid-cols-[1fr_260px]">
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
              <TrackEventLink
                projectId={project.id}
                href={project.projectUrl}
                label="view_live"
                className="rounded-md bg-primary px-md py-xs text-center text-button text-white hover:bg-primary-active"
              >
                View Live
              </TrackEventLink>
            )}
            {project.githubUrl && (
              <TrackEventLink
                projectId={project.id}
                href={project.githubUrl}
                label="github"
                className="rounded-md border border-border px-md py-xs text-center text-button text-foreground"
              >
                GitHub
              </TrackEventLink>
            )}
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-xxl">
          <h2 className="mb-lg font-display text-heading-2 text-foreground">Related Projects</h2>
          <ProjectGrid projects={related} />
        </section>
      )}
    </main>
  );
}
