import { Router } from "express";
import {
  createCategoryInputSchema,
  createTagInputSchema,
  updateCategoryInputSchema,
  updateTagInputSchema,
} from "@portfolio/shared-types";
import { authenticate } from "../../middleware/authenticate.js";
import { validate } from "../../middleware/validate.js";
import { taxonomyController } from "./taxonomy.controller.js";

/** Public taxonomy reads (with project counts). §12.6 */
export const publicCategoriesRouter: Router = Router();
publicCategoriesRouter.get("/", taxonomyController.listCategories);

export const publicTagsRouter: Router = Router();
publicTagsRouter.get("/", taxonomyController.listTags);

/** Admin taxonomy management. */
export const adminCategoriesRouter: Router = Router();
adminCategoriesRouter.use(authenticate);
adminCategoriesRouter.get("/", taxonomyController.listCategories);
adminCategoriesRouter.post("/", validate(createCategoryInputSchema), taxonomyController.createCategory);
adminCategoriesRouter.patch("/:id", validate(updateCategoryInputSchema), taxonomyController.updateCategory);
adminCategoriesRouter.delete("/:id", taxonomyController.deleteCategory);

export const adminTagsRouter: Router = Router();
adminTagsRouter.use(authenticate);
adminTagsRouter.get("/", taxonomyController.listTags);
adminTagsRouter.post("/", validate(createTagInputSchema), taxonomyController.createTag);
adminTagsRouter.patch("/:id", validate(updateTagInputSchema), taxonomyController.updateTag);
adminTagsRouter.delete("/:id", taxonomyController.deleteTag);
