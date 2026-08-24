"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Copy, GripVertical, Trash2 } from "lucide-react";
import type { Block, BlockData } from "@portfolio/shared-types";
import { BLOCK_DEFS, CONTENT_BEARING } from "@/lib/blocks";
import { BlockEditor } from "./block-editors";

const LABELS = Object.fromEntries(BLOCK_DEFS.map((d) => [d.type, d.label]));

export function BlockItem({
  block,
  onChange,
  onDuplicate,
  onDelete,
}: {
  block: Block;
  onChange: (block: Block) => void;
  onDuplicate: () => void;
  onDelete: () => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id: block.id });
  const style = { transform: CSS.Transform.toString(transform), transition, opacity: isDragging ? 0.5 : 1 };

  function requestDelete() {
    // Content-bearing blocks confirm before delete (§16.3); structural ones don't.
    if (CONTENT_BEARING.has(block.type) && !window.confirm(`Delete this ${LABELS[block.type]} block?`)) return;
    onDelete();
  }

  return (
    <div ref={setNodeRef} style={style} className="rounded-lg border border-border bg-card p-md">
      <div className="mb-sm flex items-center gap-sm">
        <button type="button" {...attributes} {...listeners} className="cursor-grab text-muted-foreground hover:text-foreground" aria-label="Drag to reorder">
          <GripVertical size={16} />
        </button>
        <span className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{LABELS[block.type]}</span>
        <div className="ml-auto flex gap-xs">
          <button type="button" onClick={onDuplicate} className="text-muted-foreground hover:text-foreground" aria-label="Duplicate">
            <Copy size={14} />
          </button>
          <button type="button" onClick={requestDelete} className="text-muted-foreground hover:text-destructive" aria-label="Delete">
            <Trash2 size={14} />
          </button>
        </div>
      </div>
      <BlockEditor data={block.data} onChange={(data: BlockData) => onChange({ ...block, data })} />
    </div>
  );
}
