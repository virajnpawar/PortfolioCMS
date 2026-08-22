import { z } from "zod";

export const analyticsEventTypeSchema = z.enum(["link_click", "download", "outbound_click"]);
export type AnalyticsEventType = z.infer<typeof analyticsEventTypeSchema>;

/** Mongo ObjectId shape — malformed ids are rejected by validate() before hitting Prisma. */
const objectIdSchema = z.string().regex(/^[a-fA-F0-9]{24}$/, "Invalid project id");

/** Client-fired pageview payload (unauthenticated, rate-limited + bot-filtered). §12.6 */
export const trackViewInputSchema = z.object({
  projectId: objectIdSchema,
  sessionId: z.string().min(8).max(128),
  referrer: z.string().max(2048).optional(),
});
export type TrackViewInput = z.infer<typeof trackViewInputSchema>;

export const trackEventInputSchema = z.object({
  eventType: analyticsEventTypeSchema,
  projectId: objectIdSchema.optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});
export type TrackEventInput = z.infer<typeof trackEventInputSchema>;

// ─────────────────────────────────────────────────────────────────────────────
// Output DTOs — Phase 3c analytics backend responses. §12.6
// ─────────────────────────────────────────────────────────────────────────────

/** Track-view endpoint response. `tracked: false` means bot-filtered or already deduped. */
export const trackViewResultSchema = z.object({
  tracked: z.boolean(),
});
export type TrackViewResult = z.infer<typeof trackViewResultSchema>;

/** One day's view count in a daily trend series. */
export const dailyViewSchema = z.object({
  date: z.string(), // "2026-07-01"
  count: z.number().int().nonnegative(),
});
export type DailyView = z.infer<typeof dailyViewSchema>;

/** Lightweight project row for the top-projects list on the overview dashboard. */
export const topProjectSchema = z.object({
  id: z.string(),
  title: z.string(),
  slug: z.string(),
  viewCount: z.number().int().nonnegative(),
});
export type TopProject = z.infer<typeof topProjectSchema>;

/** GET /admin/analytics/overview response. */
export const overviewSchema = z.object({
  totalViews: z.number().int().nonnegative(),
  totalUniqueVisitors: z.number().int().nonnegative(),
  totalEvents: z.number().int().nonnegative(),
  dailyViews: z.array(dailyViewSchema),
  topProjects: z.array(topProjectSchema),
});
export type Overview = z.infer<typeof overviewSchema>;

/** GET /admin/analytics/projects/:id response. */
export const projectAnalyticsSchema = z.object({
  totalViews: z.number().int().nonnegative(),
  totalUniqueVisitors: z.number().int().nonnegative(),
  dailyViews: z.array(dailyViewSchema),
  totalEvents: z.number().int().nonnegative(),
});
export type ProjectAnalytics = z.infer<typeof projectAnalyticsSchema>;
