import { Router } from "express";
import { createShareLinkInputSchema, updateShareLinkInputSchema } from "@portfolio/shared-types";
import { authenticate } from "../../middleware/authenticate.js";
import { validate } from "../../middleware/validate.js";
import { shareLinksController } from "./share-links.controller.js";

/** Nested under /api/v1/admin/projects/:projectId/share-links. Session-gated. §12.7 */
export const projectShareLinksRouter: Router = Router({ mergeParams: true });
projectShareLinksRouter.use(authenticate);
projectShareLinksRouter.post("/", validate(createShareLinkInputSchema), shareLinksController.create);
projectShareLinksRouter.get("/", shareLinksController.list);

/** /api/v1/admin/share-links/:id — manage a single link. Session-gated. */
export const adminShareLinksRouter: Router = Router();
adminShareLinksRouter.use(authenticate);
adminShareLinksRouter.patch("/:id", validate(updateShareLinkInputSchema), shareLinksController.update);
adminShareLinksRouter.delete("/:id", shareLinksController.remove);
adminShareLinksRouter.get("/:id/analytics", shareLinksController.analytics);

/** Public resolver — /api/v1/shared/:token. NO auth; generic 404 on any failure. */
export const publicSharedRouter: Router = Router();
publicSharedRouter.get("/:token", shareLinksController.resolve);
