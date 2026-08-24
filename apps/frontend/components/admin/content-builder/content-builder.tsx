"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { DndContext, PointerSensor, closestCenter, useSensor, useSensors, type DragEndEvent } from "@dnd-kit/core";
import { SortableContext, arrayMove, verticalListSortingStrategy } from "@dnd-kit/sortable";
import { nanoid } from "nanoid";
import { Plus } from "lucide-react";
import type { Block, BlockType } from "@portfolio/shared-types";
import { newBlock } from "@/lib/blocks";
import { useProjectBlocks, useSaveBlocks } from "@/hooks/use-blocks";
import { BlockItem } from "./block-item";
import { BlockPicker } from "./block-picker";

const AUTOSAVE_MS = 2000;
type SaveState = "idle" | "saving" | "saved" | "error";

export function ContentBuilder({ projectId }: { projectId: string }) {
  const { data: initial, isLoading } = useProjectBlocks(projectId);
  const save = useSaveBlocks(projectId);

  const [blocks, setBlocks] = useState<Block[] | null>(null);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [pickerAt, setPickerAt] = useState<number | null>(null); // insert index (0..len)

  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const dirty = useRef(false);
  const latest = useRef<Block[]>([]);

  // Hydrate once from the server, then own the state locally.
  useEffect(() => {
    if (initial && blocks === null) {
      setBlocks(initial);
      latest.current = initial;
    }
  }, [initial, blocks]);

  const doSave = useCallback(
    async (next: Block[]) => {
      setSaveState("saving");
      try {
        const saved = await save.mutateAsync(next);
        latest.current = saved;
        dirty.current = false;
        // Only re-sync editor state if nothing changed while the save was in flight.
        setBlocks((cur) => (cur && !dirty.current ? saved : cur));
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    },
    [save],
  );

  // Apply a mutation: re-sequence positions, update state, debounce a save.
  const mutate = useCallback(
    (next: Block[]) => {
      const seq = next.map((b, i) => ({ ...b, position: i }));
      setBlocks(seq);
      latest.current = seq;
      dirty.current = true;
      setSaveState("saving");
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => void doSave(seq), AUTOSAVE_MS);
    },
    [doSave],
  );

  // Cmd/Ctrl+S forces an immediate save.
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "s") {
        e.preventDefault();
        if (dirty.current) {
          if (timer.current) clearTimeout(timer.current);
          void doSave(latest.current);
        }
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [doSave]);

  useEffect(() => () => void (timer.current && clearTimeout(timer.current)), []);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 4 } }));

  if (isLoading || blocks === null) {
    return <p className="text-sm text-muted-foreground">Loading content…</p>;
  }

  function insert(type: BlockType, at: number) {
    const next = [...blocks!];
    next.splice(at, 0, newBlock(type, at));
    mutate(next);
    setPickerAt(null);
  }

  function duplicate(index: number) {
    const src = blocks![index];
    if (!src) return;
    // Share the data object by reference — edits always replace it immutably.
    const copy: Block = { ...src, id: nanoid() };
    const next = [...blocks!];
    next.splice(index + 1, 0, copy);
    mutate(next);
  }

  function onDragEnd(e: DragEndEvent) {
    const { active, over } = e;
    if (!over || active.id === over.id) return;
    const from = blocks!.findIndex((b) => b.id === active.id);
    const to = blocks!.findIndex((b) => b.id === over.id);
    if (from < 0 || to < 0) return;
    mutate(arrayMove(blocks!, from, to));
  }

  return (
    <div>
      <div className="mb-md flex items-center justify-between">
        <h2 className="text-lg font-semibold tracking-tight text-foreground">Content</h2>
        <SaveIndicator state={saveState} />
      </div>

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
        <SortableContext items={blocks.map((b) => b.id)} strategy={verticalListSortingStrategy}>
          <div className="flex flex-col gap-xs">
            {blocks.map((block, i) => (
              <div key={block.id} className="flex flex-col gap-xs">
                <AddRow open={pickerAt === i} onOpen={() => setPickerAt(i)} onClose={() => setPickerAt(null)} onPick={(t) => insert(t, i)} />
                <BlockItem block={block} onChange={(nb) => mutate(blocks.map((x) => (x.id === nb.id ? nb : x)))} onDuplicate={() => duplicate(i)} onDelete={() => mutate(blocks.filter((x) => x.id !== block.id))} />
              </div>
            ))}
            <AddRow open={pickerAt === blocks.length} onOpen={() => setPickerAt(blocks.length)} onClose={() => setPickerAt(null)} onPick={(t) => insert(t, blocks.length)} last />
          </div>
        </SortableContext>
      </DndContext>

      {blocks.length === 0 && pickerAt === null && (
        <p className="mt-sm text-sm text-muted-foreground">No content yet — use “Add block” to start.</p>
      )}
    </div>
  );
}

function AddRow({ open, onOpen, onClose, onPick, last }: { open: boolean; onOpen: () => void; onClose: () => void; onPick: (t: BlockType) => void; last?: boolean }) {
  if (open) {
    return (
      <div className="relative">
        <BlockPicker onPick={onPick} onClose={onClose} />
      </div>
    );
  }
  return (
    <button
      type="button"
      onClick={onOpen}
      className={`flex items-center justify-center gap-xxs rounded-md border border-dashed border-border py-xxs text-xs text-muted-foreground hover:border-primary hover:text-primary ${last ? "" : "opacity-0 hover:opacity-100"}`}
    >
      <Plus size={14} /> Add block
    </button>
  );
}

function SaveIndicator({ state }: { state: SaveState }) {
  const map = {
    idle: { text: "", cls: "" },
    saving: { text: "Saving…", cls: "text-muted-foreground" },
    saved: { text: "Saved ✓", cls: "text-primary" },
    error: { text: "Save failed — retry with ⌘/Ctrl+S", cls: "text-destructive" },
  } as const;
  const { text, cls } = map[state];
  return <span className={`text-xs ${cls}`}>{text}</span>;
}
