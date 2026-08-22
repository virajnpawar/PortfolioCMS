import express, { type Express } from "express";
import helmet from "helmet";
import cors from "cors";
import { toNodeHandler } from "better-auth/node";
import { auth } from "./lib/auth.js";
import { env } from "./config/env.js";
import { requestId } from "./middleware/request-id.js";
import { globalRateLimiter } from "./middleware/rate-limit.js";
import { errorHandler, notFound } from "./middleware/error-handler.js";
import { healthRouter } from "./modules/health/health.routes.js";
import { authRouter } from "./modules/auth/auth.routes.js";
import { adminProjectsRouter, publicProjectsRouter } from "./modules/projects/projects.routes.js";
import {
  adminCategoriesRouter,
  adminTagsRouter,
  publicCategoriesRouter,
  publicTagsRouter,
} from "./modules/categories-tags/taxonomy.routes.js";
import { adminMediaRouter } from "./modules/media/media.routes.js";
import { adminBlocksRouter } from "./modules/content-blocks/blocks.routes.js";
import {
  adminShareLinksRouter,
  projectShareLinksRouter,
  publicSharedRouter,
} from "./modules/share-links/share-links.routes.js";
import {
  adminAnalyticsRouter,
  publicAnalyticsRouter,
} from "./modules/analytics/analytics.routes.js";

export function createApp(): Express {
  const app = express();

  // Behind Vercel/Railway proxies — required for correct client IPs (rate limiting).
  app.set("trust proxy", 1);

  app.use(helmet());
  app.use(
    cors({
      origin: env.FRONTEND_URL,
      credentials: true, // send/receive the Better Auth session cookie cross-origin
    }),
  );
  app.use(requestId);

  // ── Better Auth ────────────────────────────────────────────────────────────
  // Must be mounted BEFORE express.json() so it can read the raw request body.
  // Express 5 uses path-to-regexp v8; a RegExp path avoids string-wildcard pitfalls.
  app.all(/^\/api\/auth\/.*/, toNodeHandler(auth));

  // Body parsing for the rest of the API.
  app.use(express.json({ limit: "1mb" }));
  app.use(globalRateLimiter);

  // ── API v1 ───────────────────────────────────────────────────────────────
  app.use("/api/v1", healthRouter);
  app.use("/api/v1/auth", authRouter);

  // Public reads
  app.use("/api/v1/projects", publicProjectsRouter);
  app.use("/api/v1/categories", publicCategoriesRouter);
  app.use("/api/v1/tags", publicTagsRouter);
  app.use("/api/v1/shared", publicSharedRouter); // token-gated project resolver
  app.use("/api/v1/analytics", publicAnalyticsRouter); // public tracking (rate-limited)

  // Admin (session-gated inside each router)
  // More specific `/blocks` mount first so it handles the request directly
  // instead of falling through the projects router (avoids a double auth check).
  app.use("/api/v1/admin/projects/:projectId/blocks", adminBlocksRouter);
  app.use("/api/v1/admin/projects/:projectId/share-links", projectShareLinksRouter);
  app.use("/api/v1/admin/projects", adminProjectsRouter);
  app.use("/api/v1/admin/share-links", adminShareLinksRouter);
  app.use("/api/v1/admin/categories", adminCategoriesRouter);
  app.use("/api/v1/admin/tags", adminTagsRouter);
  app.use("/api/v1/admin/media", adminMediaRouter);
  app.use("/api/v1/admin/analytics", adminAnalyticsRouter);

  // Fallthrough + centralized error handling.
  app.use(notFound);
  app.use(errorHandler);

  return app;
}
