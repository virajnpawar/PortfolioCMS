import { Router } from "express";
import { updateBlocksInputSchema } from "@portfolio/shared-types";
import { authenticate } from "../../middleware/authenticate.js";
import { validate } from "../../middleware/validate.js";
import { blocksController } from "./blocks.controller.js";

/**
 * Admin block routes → mounted at /api/v1/admin/projects/:projectId/blocks.
 * `mergeParams` surfaces `:projectId` from the mount path. Session-gated. §16.2
 */
export const adminBlocksRouter: Router = Router({ mergeParams: true });
adminBlocksRouter.use(authenticate);
adminBlocksRouter.get("/", blocksController.get);
adminBlocksRouter.put("/", validate(updateBlocksInputSchema), blocksController.replace); // autosave
