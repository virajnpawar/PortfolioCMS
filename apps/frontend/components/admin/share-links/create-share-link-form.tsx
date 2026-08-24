"use client";

import { useState, type FormEvent } from "react";
import type { CreateShareLinkResult } from "@portfolio/shared-types";
import { useCreateShareLink } from "@/hooks/use-share-links";
import { TokenRevealModal } from "./token-reveal-modal";
import { Button } from "@/components/ui/button";

const EXPIRY_OPTIONS = [
  { label: "24 hours", value: 1 },
  { label: "7 days", value: 7 },
  { label: "30 days", value: 30 },
  { label: "Never", value: null },
] as const;

export function CreateShareLinkForm({ projectId }: { projectId: string }) {
  const create = useCreateShareLink(projectId);
  const [expiresInDays, setExpiresInDays] = useState<number | null>(7);
  const [result, setResult] = useState<CreateShareLinkResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    try {
      const data = await create.mutateAsync({ expiresInDays });
      setResult(data);
    } catch (err) {
      setError((err as Error).message);
    }
  }

  function onCloseModal() {
    setResult(null);
  }

  return (
    <>
      <form onSubmit={onSubmit} className="flex flex-wrap items-end gap-md">
        <div className="flex flex-col gap-xxs">
          <span className="text-sm font-medium text-foreground">Expires</span>
          <div className="flex gap-xs">
            {EXPIRY_OPTIONS.map((opt) => (
              <Button
                key={String(opt.value)}
                type="button"
                size="sm"
                variant={expiresInDays === opt.value ? "default" : "outline"}
                className="rounded-full"
                onClick={() => setExpiresInDays(opt.value)}
              >
                {opt.label}
              </Button>
            ))}
          </div>
        </div>

        <Button type="submit" disabled={create.isPending}>
          {create.isPending ? "Creating…" : "Create Link"}
        </Button>
      </form>

      {error && <p className="mt-sm text-sm text-destructive">{error}</p>}

      {result && <TokenRevealModal token={result.token} onClose={onCloseModal} />}
    </>
  );
}
