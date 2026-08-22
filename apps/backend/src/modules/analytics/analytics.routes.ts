import { Router } from "express";
import {
  trackViewInputSchema,
  trackEventInputSchema,
} from "@portfolio/shared-types";
import { authenticate } from "../../middleware/authenticate.js";
import { validate } from "../../middleware/validate.js";
import { analyticsRateLimiter } from "../../middleware/rate-limit.js";
import { analyticsController } from "./analytics.controller.js";

/**
 * Public analytics routes — unauthenticated, rate-limited, bot-filtered. §12.6
 * Mounted at /api/v1/analytics.
 */
export const publicAnalyticsRouter: Router = Router();
publicAnalyticsRouter.use(analyticsRateLimiter);
publicAnalyticsRouter.post("/track", validate(trackViewInputSchema), analyticsController.track);
publicAnalyticsRouter.post("/event", validate(trackEventInputSchema), analyticsController.event);

/**
 * Admin analytics routes — session-gated overview and breakdown. §14.4
 * Mounted at /api/v1/admin/analytics.
 */
export const adminAnalyticsRouter: Router = Router();
adminAnalyticsRouter.use(authenticate);
adminAnalyticsRouter.get("/overview", analyticsController.overview);
adminAnalyticsRouter.get("/projects/:id", analyticsController.projectBreakdown);
