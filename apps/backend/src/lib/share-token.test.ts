import { describe, expect, it } from "vitest";
import { generateToken, hashToken, hashIp, hashSession, isValid } from "./share-token.js";

describe("share-token", () => {
  it("generates a 32-byte base62 token (unique, url-safe)", () => {
    const a = generateToken();
    const b = generateToken();
    expect(a).toHaveLength(32);
    expect(a).toMatch(/^[0-9A-Za-z]+$/);
    expect(a).not.toBe(b);
  });

  it("hashes a token deterministically to 64 hex chars", () => {
    expect(hashToken("abc")).toBe(hashToken("abc"));
    expect(hashToken("abc")).toMatch(/^[0-9a-f]{64}$/);
    expect(hashToken("abc")).not.toBe(hashToken("abd"));
  });

  it("salted analytics hashes are deterministic and distinct per value", () => {
    expect(hashIp("1.2.3.4")).toBe(hashIp("1.2.3.4"));
    expect(hashSession("sess-1")).toBe(hashSession("sess-1"));
    expect(hashIp("1.2.3.4")).toMatch(/^[0-9a-f]{64}$/);
    expect(hashIp("1.2.3.4")).not.toBe(hashIp("1.2.3.5"));
    expect(hashIp("1.2.3.4")).not.toBe(hashSession("1.2.3.4")); // domain separation
  });

  describe("isValid", () => {
    const now = new Date("2026-07-10T00:00:00Z");
    it("accepts an enabled, never-expiring link", () => {
      expect(isValid({ isDisabled: false, expiresAt: null }, now)).toBe(true);
    });
    it("accepts an enabled link expiring in the future", () => {
      expect(isValid({ isDisabled: false, expiresAt: new Date("2026-07-11T00:00:00Z") }, now)).toBe(true);
    });
    it("rejects a disabled link", () => {
      expect(isValid({ isDisabled: true, expiresAt: null }, now)).toBe(false);
    });
    it("rejects an expired link", () => {
      expect(isValid({ isDisabled: false, expiresAt: new Date("2026-07-09T00:00:00Z") }, now)).toBe(false);
    });
  });
});
