import { describe, expect, it } from "vitest";
import type { Block } from "@portfolio/shared-types";
import { normalizeBlocks } from "./blocks.service.js";

/** Build a block; top-level `type` mirrors `data.type` (both are in the contract). */
function block(id: string, position: number, data: Block["data"]): Block {
  return { id, type: data.type, position, data };
}

describe("normalizeBlocks", () => {
  it("strips <script> and dangerous markup from custom_html", () => {
    const [out] = normalizeBlocks([
      block("a", 0, { type: "custom_html", html: `<p>ok</p><script>alert(1)</script>` }),
    ]);
    const html = (out.data as { html: string }).html;
    expect(html).toContain("<p>ok</p>");
    expect(html).not.toContain("script");
    expect(html).not.toContain("alert");
  });

  it("sanitizes paragraph html (event handlers removed)", () => {
    const [out] = normalizeBlocks([
      block("a", 0, { type: "paragraph", html: `<p onclick="steal()">hi</p>` }),
    ]);
    const html = (out.data as { html: string }).html;
    expect(html).toContain("hi");
    expect(html).not.toContain("onclick");
  });

  it("re-sequences position from array order, ignoring incoming position", () => {
    const out = normalizeBlocks([
      block("a", 99, { type: "title", text: "First" }),
      block("b", 5, { type: "divider", style: "solid" }),
      block("c", 0, { type: "spacer", heightPx: 40 }),
    ]);
    expect(out.map((b) => b.position)).toEqual([0, 1, 2]);
    expect(out.map((b) => b.id)).toEqual(["a", "b", "c"]);
  });

  it("accepts an embed on an allowlisted host", () => {
    expect(() =>
      normalizeBlocks([
        block("a", 0, { type: "embed", provider: "youtube", url: "https://www.youtube.com/watch?v=x" }),
      ]),
    ).not.toThrow();
  });

  it("rejects an embed on a non-allowlisted host", () => {
    expect(() =>
      normalizeBlocks([
        block("a", 0, { type: "embed", provider: "youtube", url: "https://evil.example.com/x" }),
      ]),
    ).toThrow();
  });

  it("rejects a youtube video pointing at a foreign host but allows uploads", () => {
    expect(() =>
      normalizeBlocks([
        block("a", 0, { type: "video", source: "youtube", urlOrMediaId: "https://evil.example.com/v" }),
      ]),
    ).toThrow();

    expect(() =>
      normalizeBlocks([
        block("a", 0, { type: "video", source: "upload", urlOrMediaId: "media-id-123" }),
      ]),
    ).not.toThrow();
  });

  it("rejects an unknown block type via the schema", () => {
    expect(() =>
      // Deliberately malformed to prove the defensive re-parse rejects it.
      normalizeBlocks([{ id: "a", position: 0, data: { type: "marquee", text: "no" } } as unknown as Block]),
    ).toThrow();
  });
});
