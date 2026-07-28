"use client";

import { useState, type FormEvent } from "react";
import type { CreateShareLinkResult } from "@portfolio/shared-types";
import { useCreateShareLink } from "@/hooks/use-share-links";
import { TokenRevealModal } from "./token-reveal-modal";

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
      <form onSubmit={onSubmit} className="flex items-end gap-md">
        <div className="flex flex-col gap-xxs">
          <span className="text-body-sm font-medium text-foreground">Expires</span>
          <div className="flex gap-xs">
            {EXPIRY_OPTIONS.map((opt) => (
              <button
                key={String(opt.value)}
                type="button"
                onClick={() => setExpiresInDays(opt.value)}
                className={
                  "rounded-full px-md py-xxs text-caption " +
                  (expiresInDays === opt.value
                    ? "bg-primary text-white"
                    : "border border-border text-muted hover:text-foreground")
                }
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <button
          type="submit"
          disabled={create.isPending}
          className="rounded-md bg-primary px-lg py-xs text-button text-white hover:bg-primary-active disabled:opacity-60"
        >
          {create.isPending ? "Creating…" : "Create Link"}
        </button>
      </form>

      {error && <p className="mt-sm text-body-sm text-accent-orange">{error}</p>}

      {result && <TokenRevealModal token={result.token} onClose={onCloseModal} />}
    </>
  );
}
