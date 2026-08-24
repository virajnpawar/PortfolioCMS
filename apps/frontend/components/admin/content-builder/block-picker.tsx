"use client";

import { useState } from "react";
import type { BlockType } from "@portfolio/shared-types";
import { BLOCK_DEFS } from "@/lib/blocks";

/** Searchable, keyboard-navigable block-type list (Enter picks the top match). */
export function BlockPicker({ onPick, onClose }: { onPick: (type: BlockType) => void; onClose: () => void }) {
  const [q, setQ] = useState("");
  const query = q.trim().toLowerCase();
  const items = query ? BLOCK_DEFS.filter((d) => d.label.toLowerCase().includes(query) || d.type.includes(query)) : BLOCK_DEFS;

  return (
    <div className="w-72 rounded-lg border border-border bg-card p-sm shadow-lg">
      <input
        autoFocus
        value={q}
        onChange={(e) => setQ(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Enter" && items[0]) onPick(items[0].type);
          else if (e.key === "Escape") onClose();
        }}
        placeholder="Search blocks…"
        className="mb-xs w-full rounded-md border border-border bg-card px-sm py-xs text-body-sm text-foreground outline-hidden focus:border-primary"
      />
      <ul className="max-h-64 overflow-auto">
        {items.map((d) => (
          <li key={d.type}>
            <button type="button" onClick={() => onPick(d.type)} className="flex w-full flex-col rounded-md px-sm py-xs text-left hover:bg-primary hover:text-white">
              <span className="text-body-sm">{d.label}</span>
              <span className="text-caption opacity-70">{d.hint}</span>
            </button>
          </li>
        ))}
        {items.length === 0 && <li className="px-sm py-xs text-caption text-ink-muted">No matching blocks.</li>}
      </ul>
    </div>
  );
}
