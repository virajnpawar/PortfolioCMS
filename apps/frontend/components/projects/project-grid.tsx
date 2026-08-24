import type { ProjectView } from "@/lib/view-types";
import { ProjectCard } from "./project-card";

/** Responsive grid: 1 col mobile → 2 tablet → 3 desktop. §17.2 */
export function ProjectGrid({ projects }: { projects: ProjectView[] }) {
  if (projects.length === 0) {
    return (
      <div className="rounded-lg border border-border bg-card p-xxl text-center">
        <p className="text-body-md text-muted-foreground">No projects match your filters.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-lg sm:grid-cols-2 lg:grid-cols-3">
      {projects.map((p) => (
        <ProjectCard key={p.id} project={p} />
      ))}
    </div>
  );
}
