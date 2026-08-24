"use client";

import { Check, Copy } from "lucide-react";
import { useState } from "react";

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
    } catch {
      // Fallback: select the text inside the input
      const input = document.getElementById("share-token-field") as HTMLInputElement | null;
      input?.select();
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
      <div className="mx-4 w-full max-w-[28rem] rounded-lg border border-border bg-card p-xl shadow-lg">
        <h3 className="mb-xs font-display text-heading-3 text-foreground">Share Link Created</h3>
        <p className="mb-md text-body-sm text-ink-muted">
          Copy the link below and send it to your recipient.{" "}
          <strong className="text-accent-orange">This token will only be shown once.</strong>{" "}
          If you lose it, regenerate a new one.
        </p>

        <div className="flex items-center gap-sm">
          <input
            id="share-token-field"
            readOnly
            value={token}
            className="fld flex-1 font-mono text-body-sm"
            onClick={(e) => (e.target as HTMLInputElement).select()}
          />
          <button
            type="button"
            onClick={onCopy}
            className="flex items-center gap-xxs rounded-md bg-primary px-md py-xs text-button text-white hover:bg-primary-active"
          >
            {copied ? <Check size={16} /> : <Copy size={16} />}
            {copied ? "Copied" : "Copy"}
          </button>
        </div>

        <p className="mt-md text-caption text-ink-muted">
          The full URL is: <code className="rounded bg-foreground/5 px-xs py-px text-body-xs">{window.location.origin}/shared/{token}</code>
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-md w-full rounded-md border border-border px-lg py-sm text-button text-foreground hover:bg-foreground/5"
        >
          Done
        </button>
      </div>
    </div>
  );
}
