"use client";

import { useRef } from "react";
import type { Media } from "@portfolio/shared-types";
import { useUploadMedia } from "@/hooks/use-projects";
import { Button } from "@/components/ui/button";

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
      <Button type="button" variant="outline" size="sm" onClick={() => ref.current?.click()} disabled={upload.isPending}>
        {upload.isPending ? "Uploading…" : label}
      </Button>
      <input ref={ref} type="file" accept={accept} hidden onChange={(e) => onFile(e.target.files?.[0])} />
      {upload.isError && (
        <span className="text-xs text-destructive">{(upload.error as Error).message}</span>
      )}
    </div>
  );
}
