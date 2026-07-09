import { describe, expect, it } from "vitest";
import { blockDataSchema, createProjectInputSchema, slugSchema } from "./project.js";

describe("shared-types contract", () => {
  it("accepts a valid slug and rejects an invalid one", () => {
    expect(slugSchema.safeParse("riverside-banking-app").success).toBe(true);
    expect(slugSchema.safeParse("Bad Slug!").success).toBe(false);
  });

  it("validates a discriminated block payload by type", () => {
    const ok = blockDataSchema.safeParse({ type: "heading", text: "The Challenge", level: 2 });
    expect(ok.success).toBe(true);
    const bad = blockDataSchema.safeParse({ type: "heading", text: "x", level: 5 });
    expect(bad.success).toBe(false);
  });

  it("defaults arrays on create-project input", () => {
    const parsed = createProjectInputSchema.parse({ title: "Test" });
    expect(parsed.technologies).toEqual([]);
    expect(parsed.categoryIds).toEqual([]);
  });
});
