import Link from "next/link";
import type { ProjectView } from "@/lib/view-types";

/** Project grid card. §17.2 — consistent 3:2 image aspect to avoid layout jitter. */
export function ProjectCard({ project }: { project: ProjectView }) {
  const category = project.categories[0]?.name;

  return (
    <Link
      href={`/projects/${project.slug}`}
      className="group flex flex-col overflow-hidden rounded-lg border border-border bg-card transition-colors hover:border-primary"
    >
      <div className="relative aspect-[3/2] w-full overflow-hidden bg-canvas-soft">
        {project.featuredImage ? (
          <img
            src={project.featuredImage.url}
            alt={project.featuredImage.altText ?? project.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center bg-gradient-to-br from-accent-sky/30 to-accent-purple/30 font-display text-heading-3 text-ink-faint">
            {project.title.charAt(0)}
          </div>
        )}
      </div>

      <div className="flex flex-1 flex-col gap-xs p-md">
        {category && <span className="text-eyebrow uppercase text-ink-muted">{category}</span>}
        <h3 className="font-display text-heading-3 text-foreground">{project.title}</h3>
        {project.excerpt && <p className="line-clamp-2 text-body-sm text-muted-foreground">{project.excerpt}</p>}

        <div className="mt-auto flex flex-wrap items-center gap-xs pt-sm text-caption text-ink-muted">
          {project.technologies.slice(0, 3).map((t) => (
            <span key={t} className="rounded-full border border-border px-sm py-px">
              {t}
            </span>
          ))}
          {project.readingTimeMinutes ? <span>· {project.readingTimeMinutes} min</span> : null}
        </div>
      </div>
    </Link>
  );
}
