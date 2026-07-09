import { describe, expect, it } from "vitest";
import { AppError } from "./lib/errors.js";

describe("backend smoke", () => {
  it("AppError carries code + status", () => {
    const err = new AppError("PROJECT_SLUG_TAKEN", "Slug already exists.", 409, "slug");
    expect(err.status).toBe(409);
    expect(err.code).toBe("PROJECT_SLUG_TAKEN");
    expect(err.field).toBe("slug");
  });
});
