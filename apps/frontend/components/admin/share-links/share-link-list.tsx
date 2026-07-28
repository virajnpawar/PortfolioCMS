"use client";

import { useState } from "react";
import { Copy, Eye, Trash2 } from "lucide-react";
import type { ShareLinkDTO, CreateShareLinkResult } from "@portfolio/shared-types";
import { useDeleteShareLink, useProjectShareLinks, useUpdateShareLink } from "@/hooks/use-share-links";
import { TokenRevealModal } from "./token-reveal-modal";

interface Props {
  projectId: string;
}

export function ShareLinkList({ projectId }: Props) {
  const { data: links, isLoading, isError } = useProjectShareLinks(projectId);
  const update = useUpdateShareLink(projectId);
  const remove = useDeleteShareLink(projectId);

  const [revealToken, setRevealToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  if (isLoading) {
    return <p className="text-body-sm text-ink-muted">Loading share links…</p>;
  }

  if (isError) {
    return <p className="text-body-sm text-accent-orange">Failed to load share links.</p>;
  }

  if (!links || links.length === 0) {
    return <p className="text-body-sm text-ink-muted">No share links yet. Create one above.</p>;
  }

  async function onAction(id: string, action: "disable" | "enable" | "regenerate") {
    setError(null);
    setActionLoading(id);
    try {
      const result = await update.mutateAsync({ id, input: { action } });
      if (action === "regenerate") {
        setRevealToken(result.token);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setActionLoading(null);
    }
  }

  async function onDelete(id: string) {
    setError(null);
    setActionLoading(id);
    try {
      await remove.mutateAsync(id);
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setActionLoading(null);
    }
  }

  function formatDate(d: string | Date | null): string {
    if (!d) return "—";
    const date = typeof d === "string" ? new Date(d) : d;
    return date.toLocaleDateString(undefined, { month: "short", day: "numeric", year: "numeric" });
  }

  function isExpired(link: ShareLinkDTO): boolean {
    if (!link.expiresAt) return false;
    const expiry = typeof link.expiresAt === "string" ? new Date(link.expiresAt) : link.expiresAt;
    return expiry < new Date();
  }

  return (
    <div className="flex flex-col gap-sm">
      {error && <p className="text-body-sm text-accent-orange">{error}</p>}

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full text-body-sm">
          <thead>
            <tr className="border-b border-border bg-card text-left text-caption uppercase text-ink-muted">
              <th className="px-md py-xs">Status</th>
              <th className="px-md py-xs">Expires</th>
              <th className="px-md py-xs">Views</th>
              <th className="px-md py-xs">Unique</th>
              <th className="px-md py-xs">Last Accessed</th>
              <th className="px-md py-xs">Created</th>
              <th className="px-md py-xs">Actions</th>
            </tr>
          </thead>
          <tbody>
            {links.map((link) => {
              const expired = isExpired(link);
              const isActive = !link.isDisabled && !expired;
              const loading = actionLoading === link.id;
              return (
                <tr key={link.id} className="border-b border-border last:border-b-0 hover:bg-foreground/5">
                  <td className="px-md py-xs">
                    <span
                      className={
                        "inline-block rounded-full px-sm py-px text-caption font-medium " +
                        (isActive
                          ? "bg-primary/10 text-primary"
                          : "bg-foreground/5 text-ink-muted")
                      }
                    >
                      {link.isDisabled ? "Disabled" : expired ? "Expired" : "Active"}
                    </span>
                  </td>
                  <td className="whitespace-nowrap px-md py-xs text-foreground">
                    {link.expiresAt ? formatDate(link.expiresAt) : "Never"}
                  </td>
                  <td className="px-md py-xs text-foreground">{link.viewCount}</td>
                  <td className="px-md py-xs text-foreground">{link.uniqueVisitors}</td>
                  <td className="whitespace-nowrap px-md py-xs text-ink-muted">
                    {link.lastAccessedAt ? formatDate(link.lastAccessedAt) : "—"}
                  </td>
                  <td className="whitespace-nowrap px-md py-xs text-ink-muted">
                    {formatDate(link.createdAt)}
                  </td>
                  <td className="px-md py-xs">
                    <div className="flex items-center gap-xs">
                      {link.isDisabled ? (
                        <ActionButton
                          label="Enable"
                          loading={loading}
                          onClick={() => onAction(link.id, "enable")}
                        />
                      ) : (
                        <ActionButton
                          label="Disable"
                          loading={loading}
                          onClick={() => onAction(link.id, "disable")}
                        />
                      )}
                      <ActionButton
                        label="Regen"
                        loading={loading}
                        onClick={() => onAction(link.id, "regenerate")}
                      />
                      <button
                        type="button"
                        disabled={loading}
                        onClick={() => onDelete(link.id)}
                        className="rounded-md p-xs text-ink-muted hover:bg-accent-orange/10 hover:text-accent-orange disabled:opacity-40"
                        title="Delete"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {revealToken && (
        <TokenRevealModal token={revealToken} onClose={() => setRevealToken(null)} />
      )}
    </div>
  );
}

function ActionButton({
  label,
  loading,
  onClick,
}: {
  label: string;
  loading: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      disabled={loading}
      onClick={onClick}
      className="rounded-md border border-border px-sm py-xxs text-caption text-muted hover:border-primary hover:text-primary disabled:opacity-40"
    >
      {label}
    </button>
  );
}
