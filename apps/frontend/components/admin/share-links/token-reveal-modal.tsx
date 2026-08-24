"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

/**
 * Modal that reveals the raw share-link token exactly once.
 * Includes a copy-to-clipboard button. §7.3 / §12.7
 */
export function TokenRevealModal({
  token,
  onClose,
}: {
  token: string;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  async function onCopy() {
    try {
      await navigator.clipboard.writeText(token);
      setCopied(true);
      toast.success("Share link copied");
    } catch {
      // Fallback: select the text inside the input
      const input = document.getElementById("share-token-field") as HTMLInputElement | null;
      input?.select();
      toast.error("Copy failed — press Ctrl+C to copy the selected token");
    }
  }

  return (
    <Dialog open onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="max-w-[28rem]">
        <DialogHeader>
          <DialogTitle>Share Link Created</DialogTitle>
          <DialogDescription>
            Copy the link below and send it to your recipient.{" "}
            <strong className="text-destructive">This token will only be shown once.</strong>{" "}
            If you lose it, regenerate a new one.
          </DialogDescription>
        </DialogHeader>

        <div className="flex items-center gap-sm">
          <Input
            id="share-token-field"
            readOnly
            value={token}
            className="flex-1 font-mono text-sm"
            onClick={(e) => (e.target as HTMLInputElement).select()}
          />
          <Button type="button" size="sm" onClick={onCopy}>
            {copied ? <Check /> : <Copy />}
            {copied ? "Copied" : "Copy"}
          </Button>
        </div>

        <p className="text-xs text-muted-foreground">
          The full URL is:{" "}
          <code className="rounded bg-muted px-xs py-px font-mono">
            {window.location.origin}/shared/{token}
          </code>
        </p>

        <DialogFooter>
          <Button variant="outline" onClick={onClose} className="w-full">
            Done
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
