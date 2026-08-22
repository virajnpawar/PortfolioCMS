import type { Request, Response } from "express";
import type { TrackViewInput, TrackEventInput } from "@portfolio/shared-types";
import { analyticsService } from "./analytics.service.js";

export const analyticsController = {
  async track(req: Request, res: Response): Promise<void> {
    const input = req.body as TrackViewInput;
    const result = await analyticsService.track(input, req.ip, req.headers["user-agent"]);
    res.json({ data: result });
  },

  async event(req: Request, res: Response): Promise<void> {
    const input = req.body as TrackEventInput;
    const record = await analyticsService.event(input);
    res.status(201).json({ data: record });
  },

  async overview(_req: Request, res: Response): Promise<void> {
    const data = await analyticsService.overview();
    res.json({ data });
  },

  async projectBreakdown(req: Request, res: Response): Promise<void> {
    const data = await analyticsService.projectBreakdown(req.params.id as string);
    res.json({ data });
  },
};
