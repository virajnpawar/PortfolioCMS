import type { Request, Response } from "express";
import type {
  CreateCategoryInput,
  CreateTagInput,
  UpdateCategoryInput,
  UpdateTagInput,
} from "@portfolio/shared-types";
import { taxonomyService } from "./taxonomy.service.js";

export const taxonomyController = {
  async listCategories(_req: Request, res: Response): Promise<void> {
    res.json({ data: await taxonomyService.listCategories() });
  },
  async createCategory(req: Request, res: Response): Promise<void> {
    res.status(201).json({ data: await taxonomyService.createCategory(req.body as CreateCategoryInput) });
  },
  async updateCategory(req: Request, res: Response): Promise<void> {
    const data = await taxonomyService.updateCategory(req.params.id as string, req.body as UpdateCategoryInput);
    res.json({ data });
  },
  async deleteCategory(req: Request, res: Response): Promise<void> {
    await taxonomyService.deleteCategory(req.params.id as string);
    res.status(204).send();
  },

  async listTags(_req: Request, res: Response): Promise<void> {
    res.json({ data: await taxonomyService.listTags() });
  },
  async createTag(req: Request, res: Response): Promise<void> {
    res.status(201).json({ data: await taxonomyService.createTag(req.body as CreateTagInput) });
  },
  async updateTag(req: Request, res: Response): Promise<void> {
    const data = await taxonomyService.updateTag(req.params.id as string, req.body as UpdateTagInput);
    res.json({ data });
  },
  async deleteTag(req: Request, res: Response): Promise<void> {
    await taxonomyService.deleteTag(req.params.id as string);
    res.status(204).send();
  },
};
