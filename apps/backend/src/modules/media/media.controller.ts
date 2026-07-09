import type { Request, Response } from "express";
import multer from "multer";
import { MEDIA_LIMITS } from "@portfolio/shared-types";
import { Errors } from "../../lib/errors.js";
import { mediaService } from "./media.service.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: Math.max(MEDIA_LIMITS.imageMaxBytes, MEDIA_LIMITS.videoMaxBytes) },
});

/** Mutating routes need the parsed multipart file; wired via this middleware. */
export const uploadMiddleware = upload;

export const mediaController = {
  async upload(req: Request, res: Response): Promise<void> {
    const file = req.file;
    if (!file) throw Errors.badRequest("No file uploaded.", "file");
    const data = await mediaService.uploadMedia(file, req.admin!.id);
    res.status(201).json({ data });
  },
  async remove(req: Request, res: Response): Promise<void> {
    const result = await mediaService.deleteMedia(req.params.id as string, req.admin!.id);
    res.json({ data: result });
  },
};
