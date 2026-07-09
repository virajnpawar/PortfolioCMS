import type { Request, Response } from "express";
import type {
  AdminListProjectsQuery,
  CreateProjectInput,
  ListProjectsQuery,
  UpdateProjectInput,
  UpdateStatusInput,
} from "@portfolio/shared-types";
import { projectsService } from "./projects.service.js";

/** Controllers are thin: parse (already validated) → call service → shape response. */
export const projectsController = {
  // ── Public ────────────────────────────────────────────────────────────────
  async listPublic(req: Request, res: Response): Promise<void> {
    const result = await projectsService.list(req.query as unknown as ListProjectsQuery, false);
    res.json(result);
  },
  async getBySlug(req: Request, res: Response): Promise<void> {
    const data = await projectsService.getBySlugPublic(req.params.slug as string);
    res.json({ data });
  },
  async related(req: Request, res: Response): Promise<void> {
    const data = await projectsService.getRelated(req.params.slug as string);
    res.json({ data });
  },

  // ── Admin ─────────────────────────────────────────────────────────────────
  async listAdmin(req: Request, res: Response): Promise<void> {
    const result = await projectsService.list(req.query as unknown as AdminListProjectsQuery, true);
    res.json(result);
  },
  async getAdmin(req: Request, res: Response): Promise<void> {
    const data = await projectsService.getByIdAdmin(req.params.id as string);
    res.json({ data });
  },
  async create(req: Request, res: Response): Promise<void> {
    const data = await projectsService.create(req.body as CreateProjectInput, req.admin!.id);
    res.status(201).json({ data });
  },
  async update(req: Request, res: Response): Promise<void> {
    const data = await projectsService.update(req.params.id as string, req.body as UpdateProjectInput);
    res.json({ data });
  },
  async setStatus(req: Request, res: Response): Promise<void> {
    const { status } = req.body as UpdateStatusInput;
    const data = await projectsService.setStatus(req.params.id as string, status);
    res.json({ data });
  },
  async remove(req: Request, res: Response): Promise<void> {
    await projectsService.remove(req.params.id as string);
    res.status(204).send();
  },
  async duplicate(req: Request, res: Response): Promise<void> {
    const data = await projectsService.duplicate(req.params.id as string, req.admin!.id);
    res.status(201).json({ data });
  },
};
