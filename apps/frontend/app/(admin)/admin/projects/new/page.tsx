"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useCreateProject } from "@/hooks/use-projects";

/** Create step — metadata only. Opens the (future) Content Builder after save. §7.2 */
export default function NewProjectPage() {
  const router = useRouter();
  const create = useCreateProject();

  const [title, setTitle] = useState("");
  const [excerpt, setExcerpt] = useState("");
  const [client, setClient] = useState("");
  const [projectType, setProjectType] = useState("");
  const [technologies, setTechnologies] = useState("");

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    const project = await create.mutateAsync({
      title,
      excerpt: excerpt || undefined,
      client: client || undefined,
      projectType: projectType || undefined,
      technologies: technologies
        .split(",")
        .map((t) => t.trim())
        .filter(Boolean),
      categoryIds: [],
      tagIds: [],
    });
    router.push(`/admin/projects/${project.id}/edit`);
  }

  return (
    <main className="mx-auto max-w-2xl p-xxl">
      <h1 className="mb-lg font-display text-heading-1 text-foreground">New Project</h1>

      <form onSubmit={onSubmit} className="flex flex-col gap-md">
        <Field label="Title" required>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input"
            placeholder="Riverside Banking App Redesign"
          />
        </Field>
        <Field label="Excerpt" hint="Max 200 chars — used on cards and meta description.">
          <textarea
            maxLength={200}
            value={excerpt}
            onChange={(e) => setExcerpt(e.target.value)}
            className="input min-h-20"
          />
        </Field>
        <div className="grid grid-cols-2 gap-md">
          <Field label="Client">
            <input value={client} onChange={(e) => setClient(e.target.value)} className="input" />
          </Field>
          <Field label="Project type">
            <input
              value={projectType}
              onChange={(e) => setProjectType(e.target.value)}
              className="input"
              placeholder="Freelance / Personal…"
            />
          </Field>
        </div>
        <Field label="Technologies" hint="Comma-separated (Figma, React, TypeScript).">
          <input
            value={technologies}
            onChange={(e) => setTechnologies(e.target.value)}
            className="input"
          />
        </Field>

        {create.isError && (
          <p className="text-body-sm text-accent-orange">{(create.error as Error).message}</p>
        )}

        <div className="mt-sm flex gap-sm">
          <button
            type="submit"
            disabled={create.isPending || !title}
            className="rounded-md bg-primary px-lg py-sm text-button text-white hover:bg-primary-active disabled:opacity-60"
          >
            {create.isPending ? "Creating…" : "Create & continue"}
          </button>
          <button
            type="button"
            onClick={() => router.back()}
            className="rounded-md border border-border px-lg py-sm text-button text-foreground"
          >
            Cancel
          </button>
        </div>
      </form>

      <style>{`
        .input { border: 1px solid var(--border); background: var(--card); color: var(--foreground);
          border-radius: 4px; padding: 8px 12px; font-size: 15px; outline: none; width: 100%; }
        .input:focus { border-color: #1e00ff; }
      `}</style>
    </main>
  );
}

function Field({
  label,
  hint,
  required,
  children,
}: {
  label: string;
  hint?: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <label className="flex flex-col gap-xxs">
      <span className="text-body-sm font-medium text-foreground">
        {label} {required && <span className="text-accent-orange">*</span>}
      </span>
      {children}
      {hint && <span className="text-caption text-ink-muted">{hint}</span>}
    </label>
  );
}
