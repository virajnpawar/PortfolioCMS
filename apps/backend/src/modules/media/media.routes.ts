import { Router } from "express";
import { authenticate } from "../../middleware/authenticate.js";
import { mediaController, uploadMiddleware } from "./media.controller.js";

/** Admin media routes → mounted at /api/v1/admin/media. Session-gated. §16.6 / B2. */
export const adminMediaRouter: Router = Router();
adminMediaRouter.use(authenticate);
adminMediaRouter.post("/", uploadMiddleware.single("file"), mediaController.upload);
adminMediaRouter.delete("/:id", mediaController.remove);
