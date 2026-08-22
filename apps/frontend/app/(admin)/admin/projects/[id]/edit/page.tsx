"use client";

import { use, useEffect, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import type { ProjectStatus, UpdateProjectInput } from "@portfolio/shared-types";
import { useCategories, useProject, useSetProjectStatus, useTags, useUpdateProject, useUploadMedia } from "@/hooks/use-projects";
import { ContentBuilder } from "@/components/admin/content-builder/content-builder";
import { CreateShareLinkForm, ShareLinkList } from "@/components/admin/share-links";
import { ProjectStatsSection } from "@/components/admin/analytics";

interface FormState {
  title: string;
  slug: string;
  excerpt: string;
  client: string;
  projectType: string;
  projectUrl: string;
  githubUrl: string;
  technologies: string; // comma-separated in the UI
  isFeatured: boolean;
  isPrivate: boolean;
  seoTitle: string;
  seoDescription: string;
  isIndexed: boolean;
  inSitemap: boolean;
  featuredImageId: string | null;
  categoryIds: string[];
  tagIds: string[];
}

export default function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const { data: project, isLoading } = useProject(id);
  const { data: categories } = useCategories();
  const { data: tags } = useTags();
  const update = useUpdateProject(id);
  const setStatus = useSetProjectStatus();
  const uploadMedia = useUploadMedia();

  const [form, setForm] = useState<FormState | null>(null);
  const [saved, setSaved] = useState(false);
  // Tracks the live featured-image preview (uploaded url or current project image).
  const [featuredPreview, setFeaturedPreview] = useState<string | null>(null);

  useEffect(() => {
    if (!project) return;
    setForm({
      title: project.title,
      slug: project.slug,
      excerpt: project.excerpt ?? "",
      client: project.client ?? "",
      projectType: project.projectType ?? "",
      projectUrl: project.projectUrl ?? "",
      githubUrl: project.githubUrl ?? "",
      technologies: project.technologies.join(", "),
      isFeatured: project.isFeatured,
      isPrivate: project.isPrivate,
      seoTitle: project.seoTitle ?? "",
      seoDescription: project.seoDescription ?? "",
      isIndexed: project.isIndexed,
      inSitemap: project.inSitemap,
      featuredImageId: project.featuredImage?.id ?? null,
      categoryIds: project.categories.map((c) => c.id),
      tagIds: project.tags.map((t) => t.id),
    });
    setFeaturedPreview(project.featuredImage?.url ?? null);
  }, [project]);

  async function onPickFeatured(file: File | undefined) {
    if (!file) return;
    const media = await uploadMedia.mutateAsync(file);
    setForm((f) => (f ? { ...f, featuredImageId: media.id } : f));
    setFeaturedPreview(media.url);
    setSaved(false);
  }

  if (isLoading || !form || !project) {
    return <main className="p-xxl text-body-md text-muted">Loading…</main>;
  }

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => (f ? { ...f, [key]: value } : f));
    setSaved(false);
  }

  function toggleIn(list: string[], value: string): string[] {
    return list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
  }

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    const payload: UpdateProjectInput = {
      title: form.title,
      slug: form.slug,
      excerpt: form.excerpt || null,
      client: form.client || null,
      projectType: form.projectType || null,
      projectUrl: form.projectUrl || null,
      githubUrl: form.githubUrl || null,
      technologies: form.technologies.split(",").map((t) => t.trim()).filter(Boolean),
      isFeatured: form.isFeatured,
      isPrivate: form.isPrivate,
      seoTitle: form.seoTitle || null,
      seoDescription: form.seoDescription || null,
      isIndexed: form.isIndexed,
      inSitemap: form.inSitemap,
      featuredImageId: form.featuredImageId,
      categoryIds: form.categoryIds,
      tagIds: form.tagIds,
    };
    await update.mutateAsync(payload);
    setSaved(true);
  }

  return (
    <main className="mx-auto max-w-2xl p-xxl">
      <div className="mb-lg flex items-center justify-between">
        <Link href="/admin/projects" className="text-body-sm text-link hover:underline">
          ← Projects
        </Link>
        <div className="flex items-center gap-sm">
          <StatusSelect
            value={project.status}
            onChange={(status) => setStatus.mutate({ id, status })}
          />
          <button
            form="edit-form"
            type="submit"
            disabled={update.isPending}
            className="rounded-md bg-primary px-lg py-sm text-button text-white hover:bg-primary-active disabled:opacity-60"
          >
            {update.isPending ? "Saving…" : saved ? "Saved ✓" : "Save"}
          </button>
        </div>
      </div>

      <h1 className="mb-lg font-display text-heading-1 text-foreground">{form.title || "Untitled"}</h1>

      <form id="edit-form" onSubmit={onSubmit} className="flex flex-col gap-md">
        <Group title="Basics" defaultOpen>
          <Text label="Title" value={form.title} onChange={(v) => set("title", v)} />
          <Text label="Slug" value={form.slug} onChange={(v) => set("slug", v)} hint="Changing this after publish breaks existing links." />
          <TextArea label="Excerpt" value={form.excerpt} onChange={(v) => set("excerpt", v)} />
          <div className="grid grid-cols-2 gap-md">
            <Text label="Client" value={form.client} onChange={(v) => set("client", v)} />
            <Text label="Project type" value={form.projectType} onChange={(v) => set("projectType", v)} />
          </div>
        </Group>

        <Group title="Technical details">
          <Text label="Project URL" value={form.projectUrl} onChange={(v) => set("projectUrl", v)} />
          <Text label="GitHub URL" value={form.githubUrl} onChange={(v) => set("githubUrl", v)} />
          <Text label="Technologies" value={form.technologies} onChange={(v) => set("technologies", v)} hint="Comma-separated." />
          <ChipPicker
            label="Categories"
            options={(categories ?? []).map((c) => ({ id: c.id, label: c.name }))}
            selected={form.categoryIds}
            onToggle={(id2) => set("categoryIds", toggleIn(form.categoryIds, id2))}
          />
          <ChipPicker
            label="Tags"
            options={(tags ?? []).map((t) => ({ id: t.id, label: t.name }))}
            selected={form.tagIds}
            onToggle={(id2) => set("tagIds", toggleIn(form.tagIds, id2))}
          />
        </Group>

        <Group title="Featured image">
          <div className="flex items-center gap-md">
            {featuredPreview ? (
              <img
                src={featuredPreview}
                alt="Featured preview"
                className="h-24 w-24 rounded-md object-cover"
              />
            ) : (
              <div className="flex h-24 w-24 items-center justify-center rounded-md border border-border bg-card text-caption text-ink-muted">
                None
              </div>
            )}
            <div className="flex flex-col gap-xs">
              <input
                type="file"
                accept="image/*"
                disabled={uploadMedia.isPending}
                onChange={(e) => onPickFeatured(e.target.files?.[0])}
                className="text-body-sm text-foreground"
              />
              {form.featuredImageId && (
                <button
                  type="button"
                  onClick={() => {
                    setForm((f) => (f ? { ...f, featuredImageId: null } : f));
                    setFeaturedPreview(null);
                    setSaved(false);
                  }}
                  className="text-caption text-accent-orange hover:underline"
                >
                  Remove featured image
                </button>
              )}
            </div>
          </div>
          {uploadMedia.isError && (
            <p className="text-body-sm text-accent-orange">{(uploadMedia.error as Error).message}</p>
          )}
        </Group>

        <Group title="SEO">
          <Text label="SEO title" value={form.seoTitle} onChange={(v) => set("seoTitle", v)} hint="Falls back to Title." />
          <TextArea label="SEO description" value={form.seoDescription} onChange={(v) => set("seoDescription", v)} hint="Falls back to Excerpt." />
          <Check label="Indexed by search engines" checked={form.isIndexed} onChange={(v) => set("isIndexed", v)} />
          <Check label="Include in sitemap" checked={form.inSitemap} onChange={(v) => set("inSitemap", v)} />
        </Group>

        <Group title="Visibility">
          <Check label="Featured" checked={form.isFeatured} onChange={(v) => set("isFeatured", v)} />
          <Check label="Private (requires a Share Link to view)" checked={form.isPrivate} onChange={(v) => set("isPrivate", v)} />
        </Group>

        {update.isError && (
          <p className="text-body-sm text-accent-orange">{(update.error as Error).message}</p>
        )}
      </form>

      <section className="mt-xxl border-t border-border pt-xl">
        <ContentBuilder projectId={id} />
      </section>

      <section className="mt-xxl border-t border-border pt-xl">
        <div className="flex flex-col gap-md">
          <h2 className="font-display text-heading-3 text-foreground">Share Links</h2>
          <p className="text-body-sm text-ink-muted">
            Create token-gated share links to let others view this project without signing in.
            The raw token is shown exactly once on creation.
          </p>
          <CreateShareLinkForm projectId={id} />
          <ShareLinkList projectId={id} />
        </div>
      </section>

      <section className="mt-xxl border-t border-border pt-xl">
        <div className="flex flex-col gap-md">
          <h2 className="font-display text-heading-3 text-foreground">Analytics</h2>
          <ProjectStatsSection projectId={id} />
        </div>
      </section>

      <style>{`
        .fld { border: 1px solid var(--border); background: var(--card); color: var(--foreground);
          border-radius: 4px; padding: 8px 12px; font-size: 15px; outline: none; width: 100%; }
        .fld:focus { border-color: #1e00ff; }
      `}</style>
    </main>
  );
}

function Group({ title, defaultOpen, children }: { title: string; defaultOpen?: boolean; children: ReactNode }) {
  return (
    <details open={defaultOpen} className="rounded-lg border border-border bg-card p-md">
      <summary className="cursor-pointer text-body-md font-semibold text-foreground">{title}</summary>
      <div className="mt-md flex flex-col gap-md">{children}</div>
    </details>
  );
}

function Text({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  return (
    <label className="flex flex-col gap-xxs">
      <span className="text-body-sm font-medium text-foreground">{label}</span>
      <input value={value} onChange={(e) => onChange(e.target.value)} className="fld" />
      {hint && <span className="text-caption text-ink-muted">{hint}</span>}
    </label>
  );
}

function TextArea({ label, value, onChange, hint }: { label: string; value: string; onChange: (v: string) => void; hint?: string }) {
  return (
    <label className="flex flex-col gap-xxs">
      <span className="text-body-sm font-medium text-foreground">{label}</span>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} className="fld min-h-20" />
      {hint && <span className="text-caption text-ink-muted">{hint}</span>}
    </label>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: (v: boolean) => void }) {
  return (
    <label className="flex items-center gap-sm text-body-sm text-foreground">
      <input type="checkbox" checked={checked} onChange={(e) => onChange(e.target.checked)} />
      {label}
    </label>
  );
}

function ChipPicker({
  label,
  options,
  selected,
  onToggle,
}: {
  label: string;
  options: Array<{ id: string; label: string }>;
  selected: string[];
  onToggle: (id: string) => void;
}) {
  return (
    <div className="flex flex-col gap-xxs">
      <span className="text-body-sm font-medium text-foreground">{label}</span>
      {options.length === 0 ? (
        <span className="text-caption text-ink-muted">None yet.</span>
      ) : (
        <div className="flex flex-wrap gap-xs">
          {options.map((o) => (
            <button
              key={o.id}
              type="button"
              onClick={() => onToggle(o.id)}
              className={
                "rounded-full px-md py-xxs text-caption " +
                (selected.includes(o.id)
                  ? "bg-primary text-white"
                  : "border border-border text-muted hover:text-foreground")
              }
            >
              {o.label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function StatusSelect({ value, onChange }: { value: ProjectStatus; onChange: (s: ProjectStatus) => void }) {
  return (
    <select
      value={value}
      onChange={(e) => onChange(e.target.value as ProjectStatus)}
      className="rounded-md border border-border bg-card px-sm py-xs text-body-sm text-foreground"
    >
      <option value="draft">Draft</option>
      <option value="published">Published</option>
      <option value="hidden">Hidden</option>
      <option value="archived">Archived</option>
    </select>
  );
}
