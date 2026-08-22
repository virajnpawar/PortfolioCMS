import type { Prisma } from "@prisma/client";
import type { Overview, ProjectAnalytics, TrackEventInput, TrackViewInput } from "@portfolio/shared-types";
import { prisma } from "../../lib/prisma.js";
import { Errors } from "../../lib/errors.js";
import { redis } from "../../lib/redis.js";
import { hashIp, hashSession } from "../../lib/share-token.js";

/**
 * Analytics service — public tracking (bot-filtered, Redis-deduped) and admin
 * overview/breakdown aggregations. §12.6 / §14.4 / R3.
 *
 * Redis is optional (null in dev). When absent, dedup is skipped (count all).
 */

// ── Public helpers (pure, unit-testable) ──────────────────────────────────────

/** Bot user-agent detection regex. Covers crawlers, previewers, and headless browsers. */
const BOT_RE = /bot|crawl|spider|slurp|preview|headless/i;

/** Returns true when the user-agent looks like a bot/crawler. */
export function isBot(ua: string | undefined): boolean {
  if (!ua) return false; // absent UA is not a bot signal
  return BOT_RE.test(ua);
}

/** Redis dedup key for a session+project combination. 30-min TTL set by caller. */
export function dedupKey(sessionId: string, projectId: string): string {
  return `dedup:${sessionId}:${projectId}`;
}

/**
 * Mongo aggregation pipeline for a last-N-days daily-views trend. Pure (given
 * the window start), so the match/group shape is unit-testable. Optional
 * `projectId` scopes the trend to one project; omit for site-wide.
 *
 * Dates use {$date: iso} and ids use {$oid} extended JSON: $runCommandRaw does
 * not BSON-serialize plain JS Dates/ObjectIds in $match, so they silently fail
 * to compare.
 */
export function buildDailyViewsPipeline(
  days: number,
  projectId?: string,
): [
  { $match: { viewedAt: { $gte: { $date: string } }; projectId?: { $oid: string } } },
  { $group: { _id: { $dateToString: { format: string; date: string } }; count: { $sum: number } } },
  { $sort: { _id: 1 } },
] {
  const match: { viewedAt: { $gte: { $date: string } }; projectId?: { $oid: string } } = {
    viewedAt: { $gte: { $date: new Date(Date.now() - days * 86_400_000).toISOString() } },
  };
  // Stored as BSON ObjectId (@db.ObjectId) — a bare string never matches.
  if (projectId) match.projectId = { $oid: projectId };
  return [
    { $match: match },
    {
      $group: {
        _id: { $dateToString: { format: "%Y-%m-%d", date: "$viewedAt" } },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ];
}

// ── Service ───────────────────────────────────────────────────────────────────

async function track(
  input: TrackViewInput,
  ip: string | undefined,
  userAgent: string | undefined,
): Promise<{ tracked: boolean }> {
  // 1. Bot filter
  if (isBot(userAgent)) return { tracked: false };

  // 2. Redis dedup (graceful degrade when redis unavailable)
  if (redis) {
    const key = dedupKey(input.sessionId, input.projectId);
    const wasSet = await redis.set(key, "1", "EX", 1800, "NX");
    if (wasSet === null) return { tracked: false }; // already tracked in last 30 min
  }

  // 3. Record the view — IPs and session ids are salted server-side before
  // storage (§21); the raw client sessionId only feeds the ephemeral redis key.
  await Promise.all([
    prisma.projectView.create({
      data: {
        projectId: input.projectId,
        sessionHash: hashSession(input.sessionId),
        ipHash: ip ? hashIp(ip) : null,
        referrer: input.referrer ?? null,
      },
    }),
    prisma.project.update({
      where: { id: input.projectId },
      data: { viewCount: { increment: 1 } },
    }),
  ]);

  return { tracked: true };
}

async function event(input: TrackEventInput) {
  const record = await prisma.analyticsEvent.create({
    data: {
      eventType: input.eventType,
      projectId: input.projectId ?? null,
      metadata: input.metadata as Prisma.InputJsonValue | undefined,
    },
  });
  return record;
}

/** Aggregate daily views for the last N days, optionally scoped to one project. */
async function dailyViewAggregate(
  days = 30,
  projectId?: string,
): Promise<Array<{ date: string; count: number }>> {
  // MongoDB aggregation via $runCommandRaw for date-grouping; targets the
  // ProjectView collection (@@map "project_views").
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const raw = (await prisma.$runCommandRaw({
    aggregate: "project_views",
    pipeline: buildDailyViewsPipeline(days, projectId),
    cursor: { batchSize: 100 },
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
  })) as any;

  const batch: Array<{ date: string; count: number }> = [];
  if (raw?.cursor?.firstBatch) {
    for (const row of raw.cursor.firstBatch) {
      batch.push({ date: row._id as string, count: (row.count as number) ?? 0 });
    }
  }
  return batch;
}

const OVERVIEW_CACHE_KEY = "cache:analytics:overview";
const OVERVIEW_CACHE_TTL_S = 60;

async function overview(): Promise<Overview> {
  // Short-TTL redis cache when available; a miss or failure falls through to DB.
  if (redis) {
    const cached = await redis.get(OVERVIEW_CACHE_KEY).catch(() => null);
    if (cached) return JSON.parse(cached) as Overview;
  }

  const [totalViews, totalEvents, dailyViews, topProjects] = await Promise.all([
    prisma.projectView.count(),
    prisma.analyticsEvent.count(),
    dailyViewAggregate(30),
    prisma.project.findMany({
      orderBy: { viewCount: "desc" },
      take: 10,
      select: { id: true, title: true, slug: true, viewCount: true },
    }),
  ]);

  // Unique visitors via distinct salted-session count
  const sessions = await prisma.projectView.findMany({
    select: { sessionHash: true },
    distinct: ["sessionHash"],
  });

  const result: Overview = {
    totalViews,
    totalUniqueVisitors: sessions.length,
    totalEvents,
    dailyViews,
    topProjects,
  };
  if (redis) {
    await redis
      .set(OVERVIEW_CACHE_KEY, JSON.stringify(result), "EX", OVERVIEW_CACHE_TTL_S)
      .catch(() => undefined);
  }
  return result;
}

async function projectBreakdown(id: string): Promise<ProjectAnalytics> {
  const project = await prisma.project.findUnique({
    where: { id },
    select: { id: true },
  });
  if (!project) throw Errors.notFound("Project");

  const [totalViews, totalEvents, dailyViews] = await Promise.all([
    prisma.projectView.count({ where: { projectId: id } }),
    prisma.analyticsEvent.count({ where: { projectId: id } }),
    dailyViewAggregate(30, id), // scoped to this project — not site-wide
  ]);

  const sessions = await prisma.projectView.findMany({
    where: { projectId: id },
    select: { sessionHash: true },
    distinct: ["sessionHash"],
  });

  return {
    totalViews,
    totalUniqueVisitors: sessions.length,
    dailyViews,
    totalEvents,
  };
}

export const analyticsService = { track, event, overview, projectBreakdown, isBot, dedupKey };
