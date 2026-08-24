"use client";

import { useState } from "react";
import { Trash2 } from "lucide-react";
import type { ShareLinkDTO } from "@portfolio/shared-types";
import { useDeleteShareLink, useProjectShareLinks, useUpdateShareLink } from "@/hooks/use-share-links";
import { TokenRevealModal } from "./token-reveal-modal";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import GridLoader from "@/components/smoothui/grid-loader";
import PowerOffSlide from "@/components/smoothui/power-off-slide";

interface Props {
  projectId: string;
}

type ConfirmTarget = { id: string; action: "disable" | "delete" };

export function ShareLinkList({ projectId }: Props) {
  const { data: links, isLoading, isError } = useProjectShareLinks(projectId);
  const update = useUpdateShareLink(projectId);
  const remove = useDeleteShareLink(projectId);

  const [revealToken, setRevealToken] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [confirmTarget, setConfirmTarget] = useState<ConfirmTarget | null>(null);

  if (isLoading) {
    return <GridLoader color="var(--foreground)" size="sm" />;
  }

  if (isError) {
    return <p className="text-sm text-destructive">Failed to load share links.</p>;
  }

  if (!links || links.length === 0) {
    return <p className="text-sm text-muted-foreground">No share links yet. Create one above.</p>;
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

  function onConfirm() {
    if (!confirmTarget) return;
    if (confirmTarget.action === "disable") {
      void onAction(confirmTarget.id, "disable").then(() => setConfirmTarget(null));
    } else {
      void onDelete(confirmTarget.id).then(() => setConfirmTarget(null));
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
      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="overflow-x-auto rounded-lg border border-border">
        <Table>
          <TableHeader>
            <TableRow className="hover:bg-transparent">
              <TableHead>Status</TableHead>
              <TableHead>Expires</TableHead>
              <TableHead className="text-right">Views</TableHead>
              <TableHead className="text-right">Unique</TableHead>
              <TableHead>Last Accessed</TableHead>
              <TableHead>Created</TableHead>
              <TableHead className="text-right">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {links.map((link) => {
              const expired = isExpired(link);
              const isActive = !link.isDisabled && !expired;
              const loading = actionLoading === link.id;
              return (
                <TableRow key={link.id}>
                  <TableCell>
                    <Badge variant="secondary" className={isActive ? "bg-primary/10 text-primary" : undefined}>
                      {link.isDisabled ? "Disabled" : expired ? "Expired" : "Active"}
                    </Badge>
                  </TableCell>
                  <TableCell className="whitespace-nowrap">
                    {link.expiresAt ? formatDate(link.expiresAt) : "Never"}
                  </TableCell>
                  <TableCell className="text-right tabular-nums">{link.viewCount}</TableCell>
                  <TableCell className="text-right tabular-nums">{link.uniqueVisitors}</TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {link.lastAccessedAt ? formatDate(link.lastAccessedAt) : "—"}
                  </TableCell>
                  <TableCell className="whitespace-nowrap text-muted-foreground">
                    {formatDate(link.createdAt)}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-xs">
                      {link.isDisabled ? (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={loading}
                          onClick={() => onAction(link.id, "enable")}
                        >
                          Enable
                        </Button>
                      ) : (
                        <Button
                          size="sm"
                          variant="outline"
                          disabled={loading}
                          onClick={() => setConfirmTarget({ id: link.id, action: "disable" })}
                        >
                          Disable
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={loading}
                        onClick={() => onAction(link.id, "regenerate")}
                      >
                        Regen
                      </Button>
                      <Button
                        size="icon"
                        variant="ghost"
                        disabled={loading}
                        onClick={() => setConfirmTarget({ id: link.id, action: "delete" })}
                        aria-label="Delete share link"
                      >
                        <Trash2 className="size-3.5 text-muted-foreground hover:text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>

      {confirmTarget && (
        <Dialog open onOpenChange={(open) => !open && setConfirmTarget(null)}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {confirmTarget.action === "disable" ? "Disable this link?" : "Delete this link?"}
              </DialogTitle>
              <DialogDescription>
                {confirmTarget.action === "disable"
                  ? "Anyone with the link immediately loses access. You can re-enable it later."
                  : "This permanently removes the share link and its stats. This cannot be undone."}
              </DialogDescription>
            </DialogHeader>
            <PowerOffSlide
              label={confirmTarget.action === "disable" ? "Slide to disable" : "Slide to delete"}
              disabled={actionLoading !== null}
              onPowerOff={onConfirm}
            />
          </DialogContent>
        </Dialog>
      )}

      {revealToken && (
        <TokenRevealModal token={revealToken} onClose={() => setRevealToken(null)} />
      )}
    </div>
  );
}
