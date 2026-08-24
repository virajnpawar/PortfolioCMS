"use client";

import { type ReactNode } from "react";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import LinkExt from "@tiptap/extension-link";
import type { BlockData } from "@portfolio/shared-types";
import { MediaPicker } from "./media-picker";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

// Native controls that stay un-wrapped (number stepper, selects whose option
// lists are data-driven) share the shadcn input look via this class.
const NATIVE_FLD =
  "w-full rounded-md border border-input bg-card px-3 py-2 text-sm shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-[3px] focus-visible:ring-ring/50";

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <label className="flex flex-col gap-xxs">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      {children}
    </label>
  );
}

function In({ label, value, onChange, placeholder }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  return (
    <Field label={label}>
      <Input value={value} placeholder={placeholder} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

function Area({ label, value, onChange, mono }: { label: string; value: string; onChange: (v: string) => void; mono?: boolean }) {
  return (
    <Field label={label}>
      <Textarea className={`min-h-24 ${mono ? "font-mono" : ""}`} value={value} onChange={(e) => onChange(e.target.value)} />
    </Field>
  );
}

function Sel<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (v: T) => void }) {
  return (
    <Field label={label}>
      <select className={NATIVE_FLD} value={value} onChange={(e) => onChange(e.target.value as T)}>
        {options.map((o) => (
          <option key={o} value={o}>
            {o}
          </option>
        ))}
      </select>
    </Field>
  );
}

/** Tiptap rich-text editor → HTML. Client-only (immediatelyRender:false for SSR). */
function ParagraphEditor({ html, onChange }: { html: string; onChange: (html: string) => void }) {
  const editor = useEditor({
    extensions: [StarterKit, LinkExt.configure({ openOnClick: false })],
    content: html || "<p></p>",
    immediatelyRender: false,
    onUpdate: ({ editor }) => onChange(editor.getHTML()),
  });

  const Btn = ({ on, active, children }: { on: () => void; active?: boolean; children: ReactNode }) => (
    <button
      type="button"
      onMouseDown={(e) => {
        e.preventDefault();
        on();
      }}
      className={`rounded px-sm py-xxs text-xs ${active ? "bg-primary text-white" : "text-foreground hover:bg-border"}`}
    >
      {children}
    </button>
  );

  return (
    <div className="rounded-md border border-border bg-card">
      <div className="flex gap-xxs border-b border-border p-xxs">
        <Btn on={() => editor?.chain().focus().toggleBold().run()} active={editor?.isActive("bold")}>
          <b>B</b>
        </Btn>
        <Btn on={() => editor?.chain().focus().toggleItalic().run()} active={editor?.isActive("italic")}>
          <i>I</i>
        </Btn>
        <Btn on={() => editor?.chain().focus().toggleCode().run()} active={editor?.isActive("code")}>
          {"</>"}
        </Btn>
        <Btn
          on={() => {
            const url = window.prompt("Link URL");
            if (url) editor?.chain().focus().setLink({ href: url }).run();
            else editor?.chain().focus().unsetLink().run();
          }}
          active={editor?.isActive("link")}
        >
          🔗
        </Btn>
      </div>
      <EditorContent editor={editor} className="min-h-16 px-sm py-xs text-sm text-foreground [&_a]:text-primary [&_a]:underline" />
    </div>
  );
}

/** Renders the right editor for a block's data. Each branch narrows the union. */
export function BlockEditor({ data, onChange }: { data: BlockData; onChange: (d: BlockData) => void }) {
  switch (data.type) {
    case "title":
      return <In label="Title" value={data.text} onChange={(text) => onChange({ ...data, text })} placeholder="Project title" />;

    case "heading":
      return (
        <div className="grid grid-cols-[1fr_auto] gap-sm">
          <In label="Heading" value={data.text} onChange={(text) => onChange({ ...data, text })} />
          <Sel label="Level" value={String(data.level)} options={["2", "3", "4"] as const} onChange={(v) => onChange({ ...data, level: Number(v) as 2 | 3 | 4 })} />
        </div>
      );

    case "paragraph":
      return <ParagraphEditor html={data.html} onChange={(html) => onChange({ ...data, html })} />;

    case "image":
      return (
        <div className="flex flex-col gap-sm">
          <MediaPicker accept="image/*" label={data.url ? "Replace image" : "Upload image"} onPick={(m) => onChange({ ...data, mediaId: m.id, url: m.url })} />
          {data.url && <img src={data.url} alt={data.alt ?? ""} className="max-h-48 rounded-md object-contain" />}
          <In label="Alt text" value={data.alt ?? ""} onChange={(alt) => onChange({ ...data, alt })} />
          <In label="Caption" value={data.caption ?? ""} onChange={(caption) => onChange({ ...data, caption })} />
        </div>
      );

    case "gallery":
      return (
        <div className="flex flex-col gap-sm">
          <MediaPicker accept="image/*" label="Add image" onPick={(m) => onChange({ ...data, mediaIds: [...data.mediaIds, m.id], urls: [...(data.urls ?? []), m.url] })} />
          {(data.urls?.length ?? 0) > 0 && (
            <div className="flex flex-wrap gap-xs">
              {data.urls!.map((u, i) => (
                <div key={i} className="relative">
                  <img src={u} alt="" className="h-16 w-16 rounded object-cover" />
                  <button
                    type="button"
                    onClick={() => onChange({ ...data, mediaIds: data.mediaIds.filter((_, j) => j !== i), urls: (data.urls ?? []).filter((_, j) => j !== i) })}
                    className="absolute -right-1 -top-1 rounded-full bg-destructive px-xxs text-xs text-white"
                  >
                    ×
                  </button>
                </div>
              ))}
            </div>
          )}
          <Sel label="Layout" value={data.layout} options={["grid", "carousel"] as const} onChange={(layout) => onChange({ ...data, layout })} />
        </div>
      );

    case "video":
      return (
        <div className="flex flex-col gap-sm">
          <Sel label="Source" value={data.source} options={["upload", "youtube", "vimeo"] as const} onChange={(source) => onChange({ ...data, source, urlOrMediaId: "" })} />
          {data.source === "upload" ? (
            <>
              <MediaPicker accept="video/*" label={data.urlOrMediaId ? "Replace video" : "Upload video"} onPick={(m) => onChange({ ...data, urlOrMediaId: m.url })} />
              {data.urlOrMediaId && <video src={data.urlOrMediaId} controls className="max-h-48 rounded-md" />}
            </>
          ) : (
            <In label={`${data.source} URL`} value={data.urlOrMediaId} onChange={(urlOrMediaId) => onChange({ ...data, urlOrMediaId })} placeholder="https://…" />
          )}
        </div>
      );

    case "embed":
      return (
        <div className="flex flex-col gap-sm">
          <Sel label="Provider" value={data.provider} options={["youtube", "vimeo", "figma", "codepen", "spotify"] as const} onChange={(provider) => onChange({ ...data, provider })} />
          <In label="URL" value={data.url} onChange={(url) => onChange({ ...data, url })} placeholder="https://…" />
        </div>
      );

    case "code":
      return (
        <div className="flex flex-col gap-sm">
          <In label="Language" value={data.language} onChange={(language) => onChange({ ...data, language })} placeholder="typescript" />
          <Area label="Code" value={data.code} onChange={(code) => onChange({ ...data, code })} mono />
        </div>
      );

    case "quote":
      return (
        <div className="flex flex-col gap-sm">
          <Area label="Quote" value={data.text} onChange={(text) => onChange({ ...data, text })} />
          <In label="Attribution" value={data.attribution ?? ""} onChange={(attribution) => onChange({ ...data, attribution })} />
        </div>
      );

    case "divider":
      return <Sel label="Style" value={data.style} options={["solid", "dashed"] as const} onChange={(style) => onChange({ ...data, style })} />;

    case "button":
      return (
        <div className="flex flex-col gap-sm">
          <In label="Label" value={data.label} onChange={(label) => onChange({ ...data, label })} />
          <In label="URL" value={data.url} onChange={(url) => onChange({ ...data, url })} placeholder="https://…" />
          <Sel label="Style" value={data.style} options={["primary", "secondary"] as const} onChange={(style) => onChange({ ...data, style })} />
        </div>
      );

    case "spacer":
      return (
        <Field label="Height (px)">
          <input type="number" min={8} max={400} className={NATIVE_FLD} value={data.heightPx} onChange={(e) => onChange({ ...data, heightPx: Math.max(1, Number(e.target.value) || 1) })} />
        </Field>
      );

    case "custom_html":
      return <Area label="Custom HTML (sanitized on save)" value={data.html} onChange={(html) => onChange({ ...data, html })} mono />;
  }
}
