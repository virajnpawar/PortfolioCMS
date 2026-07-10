import type { Request, Response } from "express";
import type { UpdateBlocksInput } from "@portfolio/shared-types";
import { blocksService } from "./blocks.service.js";

/** Thin controllers: params/body already validated → call service → shape response. */
export const blocksController = {
  async get(req: Request, res: Response): Promise<void> {
    const data = await blocksService.getBlocks(req.params.projectId as string);
    res.json({ data });
  },
  async replace(req: Request, res: Response): Promise<void> {
    const { blocks } = req.body as UpdateBlocksInput;
    const data = await blocksService.replaceBlocks(req.params.projectId as string, blocks);
    res.json({ data });
  },
};
