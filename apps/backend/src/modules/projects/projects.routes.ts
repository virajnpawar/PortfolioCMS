import { Router } from "express";
import {
  adminListProjectsQuerySchema,
  createProjectInputSchema,
  listProjectsQuerySchema,
  updateProjectInputSchema,
  updateStatusInputSchema,
} from "@portfolio/shared-types";
import { authenticate } from "../../middleware/authenticate.js";
import { validate } from "../../middleware/validate.js";
import { projectsController } from "./projects.controller.js";

/** Public, unauthenticated read routes → mounted at /api/v1/projects. §12.3 */
export const publicProjectsRouter: Router = Router();
publicProjectsRouter.get("/", validate(listProjectsQuerySchema, "query"), projectsController.listPublic);
publicProjectsRouter.get("/:slug/related", projectsController.related);
publicProjectsRouter.get("/:slug", projectsController.getBySlug);

/** Admin routes → mounted at /api/v1/admin/projects. All require a session. */
export const adminProjectsRouter: Router = Router();
adminProjectsRouter.use(authenticate);
adminProjectsRouter.get("/", validate(adminListProjectsQuerySchema, "query"), projectsController.listAdmin);
adminProjectsRouter.post("/", validate(createProjectInputSchema), projectsController.create);
adminProjectsRouter.get("/:id", projectsController.getAdmin);
adminProjectsRouter.patch("/:id", validate(updateProjectInputSchema), projectsController.update);
adminProjectsRouter.delete("/:id", projectsController.remove);
adminProjectsRouter.post("/:id/duplicate", projectsController.duplicate);
adminProjectsRouter.patch("/:id/status", validate(updateStatusInputSchema), projectsController.setStatus);
