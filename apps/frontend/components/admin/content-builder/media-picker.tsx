"use client";

import { useRef } from "react";
import type { Media } from "@portfolio/shared-types";
import { useUploadMedia } from "@/hooks/use-projects";

/**
 * Minimal media picker: uploads a new file via the existing media endpoint and
 * hands back the created {id, url}. (Listing existing media is deferred — a
 * library endpoint doesn't exist yet.) §16.6
 */
export function MediaPicker({
  accept,
  label = "Upload",
  onPick,
}: {
  accept: string;
  label?: string;
  onPick: (media: Media) => void;
}) {
  const upload = useUploadMedia();
  const ref = useRef<HTMLInputElement>(null);

  async function onFile(file: File | undefined) {
    if (!file) return;
    const media = await upload.mutateAsync(file);
    onPick(media);
    if (ref.current) ref.current.value = "";
  }

  return (
    <div className="flex items-center gap-sm">
      <button
        type="button"
        onClick={() => ref.current?.click()}
        disabled={upload.isPending}
        className="rounded-md border border-border bg-card px-md py-xs text-body-sm text-foreground hover:border-primary disabled:opacity-60"
      >
        {upload.isPending ? "Uploading…" : label}
      </button>
      <input ref={ref} type="file" accept={accept} hidden onChange={(e) => onFile(e.target.files?.[0])} />
      {upload.isError && (
        <span className="text-caption text-accent-orange">{(upload.error as Error).message}</span>
      )}
    </div>
  );
}
