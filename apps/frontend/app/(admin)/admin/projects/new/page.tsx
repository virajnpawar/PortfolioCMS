"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { useCreateProject } from "@/hooks/use-projects";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";

/** Create step — metadata only. Opens the Content Builder after save. §7.2 */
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
    <main className="mx-auto flex max-w-2xl flex-col gap-xl p-xxl">
      <h1 className="text-2xl font-semibold tracking-tight text-foreground">New Project</h1>

      <form onSubmit={onSubmit} className="flex flex-col gap-md">
        <Field label="Title" required>
          <Input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Riverside Banking App Redesign"
          />
        </Field>
        <Field label="Excerpt" hint="Max 200 chars — used on cards and meta description.">
          <Textarea maxLength={200} className="min-h-20" value={excerpt} onChange={(e) => setExcerpt(e.target.value)} />
        </Field>
        <div className="grid grid-cols-2 gap-md">
          <Field label="Client">
            <Input value={client} onChange={(e) => setClient(e.target.value)} />
          </Field>
          <Field label="Project type">
            <Input value={projectType} onChange={(e) => setProjectType(e.target.value)} placeholder="Freelance / Personal…" />
          </Field>
        </div>
        <Field label="Technologies" hint="Comma-separated (Figma, React, TypeScript).">
          <Input value={technologies} onChange={(e) => setTechnologies(e.target.value)} />
        </Field>

        {create.isError && (
          <p className="text-sm text-destructive">{(create.error as Error).message}</p>
        )}

        <div className="mt-sm flex gap-sm">
          <Button type="submit" disabled={create.isPending || !title}>
            {create.isPending ? "Creating…" : "Create & continue"}
          </Button>
          <Button type="button" variant="outline" onClick={() => router.back()}>
            Cancel
          </Button>
        </div>
      </form>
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
  // Label wraps the control for implicit association (click-to-focus).
  return (
    <Label className="flex-col items-start gap-xxs font-normal">
      <span className="text-sm font-medium text-foreground">
        {label} {required && <span className="text-accent-orange">*</span>}
      </span>
      {children}
      {hint && <span className="text-xs font-normal text-muted-foreground">{hint}</span>}
    </Label>
  );
}
