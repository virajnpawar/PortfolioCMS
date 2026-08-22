import { describe, expect, it } from "vitest";
import { isBot, dedupKey, buildDailyViewsPipeline } from "./analytics.service.js";

describe("isBot", () => {
  it("detects common search engine crawlers", () => {
    expect(isBot("Mozilla/5.0 (compatible; Googlebot/2.1; +http://www.google.com/bot.html)")).toBe(true);
    expect(isBot("Mozil la/5.0 (compatible; bingbot/2.0; +http://www.bing.com/bingbot.htm)")).toBe(true);
    expect(isBot("Slurp/3.0 (compatible; Yahoo! Slurp; http://help.yahoo.com/help/us/ysearch/slurp)")).toBe(true);
  });

  it("detects preview/headless user-agents", () => {
    expect(isBot("Twitterbot/1.0")).toBe(true);
    expect(isBot("Slackbot-LinkExpanding 1.0")).toBe(true);
    expect(isBot("Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) HeadlessChrome/91.0.4472.124 Safari/537.36")).toBe(true);
  });

  it("allows real browser user-agents", () => {
    expect(isBot("Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36")).toBe(false);
    expect(isBot("Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.2 Safari/605.1.15")).toBe(false);
    expect(isBot("Mozilla/5.0 (iPhone; CPU iPhone OS 17_1 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.1 Mobile/15E148 Safari/604.1")).toBe(false);
  });

  it("returns false for undefined user-agent", () => {
    expect(isBot(undefined)).toBe(false);
  });

  it("returns false for empty string", () => {
    expect(isBot("")).toBe(false);
  });
});

describe("dedupKey", () => {
  it("returns the correct format", () => {
    const key = dedupKey("session-abc", "proj-123");
    expect(key).toBe("dedup:session-abc:proj-123");
  });

  it("is distinct for different sessions on the same project", () => {
    const a = dedupKey("session-a", "proj-1");
    const b = dedupKey("session-b", "proj-1");
    expect(a).not.toBe(b);
  });

  it("is distinct for the same session on different projects", () => {
    const a = dedupKey("session-1", "proj-a");
    const b = dedupKey("session-1", "proj-b");
    expect(a).not.toBe(b);
  });
});

describe("buildDailyViewsPipeline", () => {
  const [match, group, sort] = buildDailyViewsPipeline(30, "507f1f77bcf86cd799439011") as [
    { $match: { viewedAt: { $gte: { $date: string } }; projectId?: { $oid: string } } },
    { $group: { _id: { $dateToString: { format: string } }; count: { $sum: number } } },
    { $sort: Record<string, number> },
  ];

  it("scopes the match stage to the given project", () => {
    // {$oid} extended JSON — stored as ObjectId, a bare string never matches.
    expect(match.$match.projectId).toEqual({ $oid: "507f1f77bcf86cd799439011" });
    // Extended JSON, not a JS Date — runCommandRaw drops bare Dates in $match.
    expect(match.$match.viewedAt.$gte.$date).toMatch(/^\d{4}-\d{2}-\d{2}T/);
  });

  it("omits the project filter for site-wide trends", () => {
    const [siteMatch] = buildDailyViewsPipeline(7) as [{ $match: { projectId?: unknown } }];
    expect(siteMatch.$match.projectId).toBeUndefined();
  });

  it("groups by UTC day, sums counts, sorts ascending", () => {
    expect(group.$group._id.$dateToString.format).toBe("%Y-%m-%d");
    expect(group.$group.count).toEqual({ $sum: 1 });
    expect(sort.$sort).toEqual({ _id: 1 });
  });
});
