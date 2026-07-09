import { z } from "zod";

export const analyticsEventTypeSchema = z.enum(["link_click", "download", "outbound_click"]);
export type AnalyticsEventType = z.infer<typeof analyticsEventTypeSchema>;

/** Client-fired pageview payload (unauthenticated, rate-limited + bot-filtered). §12.6 */
export const trackViewInputSchema = z.object({
  projectId: z.string(),
  sessionId: z.string(),
  referrer: z.string().optional(),
});
export type TrackViewInput = z.infer<typeof trackViewInputSchema>;

export const trackEventInputSchema = z.object({
  eventType: analyticsEventTypeSchema,
  projectId: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});
export type TrackEventInput = z.infer<typeof trackEventInputSchema>;
