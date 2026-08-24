"use client";

import { useState } from "react";
import Link from "next/link";
import { Eye, EyeOff, MoreHorizontal, Trash2, Copy } from "lucide-react";
import type { ProjectSort, ProjectStatus } from "@portfolio/shared-types";
import {
  useAdminProjects,
  useDeleteProject,
  useDuplicateProject,
  useSetProjectStatus,
} from "@/hooks/use-projects";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import GridLoader from "@/components/smoothui/grid-loader";
import PowerOffSlide from "@/components/smoothui/power-off-slide";
import { toast } from "sonner";

const STATUS_TABS: Array<{ value: ProjectStatus | "all"; label: string }> = [
  { value: "all", label: "All" },
  { value: "draft", label: "Draft" },
  { value: "published", label: "Published" },
  { value: "hidden", label: "Hidden" },
  { value: "archived", label: "Archived" },
];

const STATUS_BADGE: Record<ProjectStatus, string> = {
  draft: "bg-muted text-muted-foreground",
  published: "bg-primary/10 text-primary",
  hidden: "bg-accent-orange/15 text-accent-orange",
  archived: "bg-foreground/10 text-muted-foreground",
};

export default function AdminProjectsPage() {
  const [tab, setTab] = useState<ProjectStatus | "all">("all");
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<ProjectSort>("newest");
  const [deleteTarget, setDeleteTarget] = useState<{ id: string; title: string } | null>(null);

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
    <main className="mx-auto flex max-w-content flex-col gap-xl p-xxl">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Projects</h1>
        <Button asChild>
          <Link href="/admin/projects/new">+ Add Project</Link>
        </Button>
      </div>

      {/* Filter chips */}
      <div className="flex flex-wrap gap-xs">
        {STATUS_TABS.map((t) => (
          <Button
            key={t.value}
            variant={tab === t.value ? "default" : "outline"}
            size="sm"
            className="rounded-full"
            onClick={() => setTab(t.value)}
          >
            {t.label}
          </Button>
        ))}
      </div>

      {/* Search + sort */}
      <div className="flex flex-wrap gap-sm">
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search title, client, tech…"
          className="min-w-64 max-w-[28rem] flex-1"
        />
        <Select value={sort} onValueChange={(v) => setSort(v as ProjectSort)}>
          <SelectTrigger size="sm" className="w-44">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="newest">Newest</SelectItem>
            <SelectItem value="oldest">Oldest</SelectItem>
            <SelectItem value="most_viewed">Most viewed</SelectItem>
            <SelectItem value="alphabetical">A–Z</SelectItem>
            <SelectItem value="featured">Featured</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {isLoading && <GridLoader color="var(--foreground)" />}
      {isError && <p className="text-sm text-destructive">{(error as Error)?.message ?? "Failed to load projects."}</p>}

      {data && data.data.length === 0 && (
        <div className="rounded-lg border border-border bg-card p-xxl text-center">
          <p className="text-sm text-muted-foreground">No projects yet.</p>
          <Link href="/admin/projects/new" className="mt-sm inline-block text-primary underline">
            Create your first project
          </Link>
        </div>
      )}

      {data && data.data.length > 0 && (
        <div className="rounded-lg border border-border">
          <Table>
            <TableHeader>
              <TableRow className="hover:bg-transparent">
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Views</TableHead>
                <TableHead>Updated</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {data.data.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    <Link href={`/admin/projects/${p.id}/edit`} className="font-medium text-foreground hover:text-primary">
                      {p.title}
                    </Link>
                    {p.isFeatured && <span className="ml-xs text-caption text-accent-pink">★</span>}
                  </TableCell>
                  <TableCell>
                    <Badge variant="secondary" className={STATUS_BADGE[p.status]}>
                      {p.status}
                    </Badge>
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-muted-foreground">{p.viewCount}</TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(p.updatedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" aria-label={`Actions for ${p.title}`}>
                          <MoreHorizontal className="size-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        {p.status !== "published" ? (
                          <DropdownMenuItem
                            onClick={() =>
                              setStatus.mutate(
                                { id: p.id, status: "published" },
                                {
                                  onSuccess: () => toast.success(`"${p.title}" published`),
                                  onError: () => toast.error("Couldn't publish project"),
                                },
                              )
                            }
                          >
                            <Eye /> Publish
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem
                            onClick={() =>
                              setStatus.mutate(
                                { id: p.id, status: "hidden" },
                                {
                                  onSuccess: () => toast.success(`"${p.title}" hidden`),
                                  onError: () => toast.error("Couldn't hide project"),
                                },
                              )
                            }
                          >
                            <EyeOff /> Hide
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() =>
                            dup.mutate(p.id, {
                              onSuccess: () => toast.success(`Duplicated "${p.title}"`),
                              onError: () => toast.error("Couldn't duplicate project"),
                            })
                          }
                        >
                          <Copy /> Duplicate
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem variant="destructive" onClick={() => setDeleteTarget({ id: p.id, title: p.title })}>
                          <Trash2 /> Delete…
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      {data && data.meta.totalPages > 1 && (
        <p className="text-xs text-muted-foreground">
          Page {data.meta.page} of {data.meta.totalPages} · {data.meta.total} total
        </p>
      )}

      {/* Destructive confirm: slide-to-delete instead of window.confirm */}
      <Dialog open={deleteTarget !== null} onOpenChange={(open) => !open && setDeleteTarget(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete “{deleteTarget?.title}”?</DialogTitle>
            <DialogDescription>
              This permanently removes the project and cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <PowerOffSlide
            label="Slide to delete"
            disabled={del.isPending}
            onPowerOff={() => {
              if (!deleteTarget) return;
              del.mutate(deleteTarget.id, {
                onSuccess: () => {
                  toast.success(`Deleted "${deleteTarget.title}"`);
                  setDeleteTarget(null);
                },
                onError: () => toast.error("Couldn't delete project"),
              });
            }}
          />
        </DialogContent>
      </Dialog>
    </main>
  );
}
