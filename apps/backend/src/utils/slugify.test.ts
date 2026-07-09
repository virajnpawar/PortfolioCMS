import { describe, expect, it } from "vitest";
import { slugify } from "./slugify.js";

describe("slugify", () => {
  it("lowercases and hyphenates", () => {
    expect(slugify("Riverside Banking App")).toBe("riverside-banking-app");
  });
  it("collapses separators and trims", () => {
    expect(slugify("  Hello --- World!!  ")).toBe("hello-world");
  });
  it("strips diacritics", () => {
    expect(slugify("Café Déjà")).toBe("cafe-deja");
  });
  it("handles symbols-only input to empty", () => {
    expect(slugify("!!!")).toBe("");
  });
});
