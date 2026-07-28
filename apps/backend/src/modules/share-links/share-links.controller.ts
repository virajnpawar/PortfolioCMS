import type { Request, Response } from "express";
import type { CreateShareLinkInput, UpdateShareLinkInput } from "@portfolio/shared-types";
import { shareLinksService } from "./share-links.service.js";

export const shareLinksController = {
  async create(req: Request, res: Response): Promise<void> {
    const { expiresInDays } = req.body as CreateShareLinkInput;
    const data = await shareLinksService.create(req.params.projectId as string, req.admin!.id, expiresInDays);
    res.status(201).json({ data });
  },
  async list(req: Request, res: Response): Promise<void> {
    const data = await shareLinksService.list(req.params.projectId as string);
    res.json({ data });
  },
  async update(req: Request, res: Response): Promise<void> {
    const { action } = req.body as UpdateShareLinkInput;
    const data = await shareLinksService.update(req.params.id as string, action);
    res.json({ data });
  },
  async remove(req: Request, res: Response): Promise<void> {
    await shareLinksService.remove(req.params.id as string);
    res.status(204).send();
  },
  async analytics(req: Request, res: Response): Promise<void> {
    const data = await shareLinksService.getAnalytics(req.params.id as string);
    res.json({ data });
  },
  // Public, unauthenticated. Generic 404 on any failure (service enforces it).
  async resolve(req: Request, res: Response): Promise<void> {
    const data = await shareLinksService.resolve(
      req.params.token as string,
      req.ip,
      req.headers["user-agent"],
    );
    res.json({ data });
  },
};
