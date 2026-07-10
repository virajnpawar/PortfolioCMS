import { nanoid } from "nanoid";
import type { Block, BlockData, BlockType } from "@portfolio/shared-types";

/** Picker/menu metadata for each block type. §16.2 */
export interface BlockDef {
  type: BlockType;
  label: string;
  hint: string;
}

export const BLOCK_DEFS: BlockDef[] = [
  { type: "title", label: "Title", hint: "Large page title" },
  { type: "heading", label: "Heading", hint: "Section heading (H2–H4)" },
  { type: "paragraph", label: "Text", hint: "Rich paragraph" },
  { type: "image", label: "Image", hint: "Single image + caption" },
  { type: "gallery", label: "Gallery", hint: "Multiple images" },
  { type: "video", label: "Video", hint: "Upload / YouTube / Vimeo" },
  { type: "embed", label: "Embed", hint: "YouTube, Figma, CodePen…" },
  { type: "code", label: "Code", hint: "Syntax-highlighted code" },
  { type: "quote", label: "Quote", hint: "Blockquote + attribution" },
  { type: "divider", label: "Divider", hint: "Horizontal rule" },
  { type: "button", label: "Button", hint: "Call-to-action link" },
  { type: "spacer", label: "Spacer", hint: "Vertical gap" },
  { type: "custom_html", label: "Custom HTML", hint: "Raw HTML (sanitized)" },
];

/** Content-bearing types get a delete confirmation (§16.3). */
export const CONTENT_BEARING: ReadonlySet<BlockType> = new Set<BlockType>([
  "title",
  "heading",
  "paragraph",
  "image",
  "gallery",
  "video",
  "embed",
  "code",
  "quote",
  "custom_html",
]);

function defaultData(type: BlockType): BlockData {
  switch (type) {
    case "title":
      return { type, text: "" };
    case "heading":
      return { type, text: "", level: 2 };
    case "paragraph":
      return { type, html: "" };
    case "image":
      return { type, mediaId: "" };
    case "gallery":
      return { type, mediaIds: [], layout: "grid" };
    case "video":
      return { type, source: "youtube", urlOrMediaId: "" };
    case "embed":
      return { type, provider: "youtube", url: "" };
    case "code":
      return { type, language: "typescript", code: "" };
    case "quote":
      return { type, text: "" };
    case "divider":
      return { type, style: "solid" };
    case "button":
      return { type, label: "", url: "", style: "primary" };
    case "spacer":
      return { type, heightPx: 48 };
    case "custom_html":
      return { type, html: "" };
  }
}

/** Create a fresh block with a stable nanoid id. */
export function newBlock(type: BlockType, position: number): Block {
  return { id: nanoid(), type, position, data: defaultData(type) };
}
