import { randomUUID } from "node:crypto";
import type { NextFunction, Request, Response } from "express";

/** Attaches a correlation id to every request/response for log tracing. §10.4 */
export function requestId(req: Request, res: Response, next: NextFunction): void {
  const id = req.header("x-request-id") ?? randomUUID();
  req.id = id;
  res.setHeader("x-request-id", id);
  next();
}
