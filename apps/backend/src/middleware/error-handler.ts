import type { NextFunction, Request, Response } from "express";
import { AppError } from "../lib/errors.js";
import { isProd } from "../config/env.js";

/** 404 for unmatched routes. */
export function notFound(req: Request, _res: Response, next: NextFunction): void {
  next(new AppError("NOT_FOUND", `Route ${req.method} ${req.path} not found.`, 404));
}

/**
 * Centralized error handler — converts any thrown error into the consistent JSON
 * shape from §10.5 and never leaks stack traces in production. §10.4 / §21
 */
export function errorHandler(
  err: unknown,
  req: Request,
  res: Response,
  _next: NextFunction,
): void {
  const appErr =
    err instanceof AppError
      ? err
      : new AppError("INTERNAL_ERROR", "Something went wrong.", 500);

  if (appErr.status >= 500) {
    // eslint-disable-next-line no-console
    console.error(`[${req.id ?? "-"}]`, err);
  }

  res.status(appErr.status).json({
    error: {
      code: appErr.code,
      message: appErr.message,
      ...(appErr.field ? { field: appErr.field } : {}),
      ...((appErr as AppError & { details?: unknown }).details
        ? { details: (appErr as AppError & { details?: unknown }).details }
        : {}),
      ...(isProd ? {} : { requestId: req.id }),
    },
  });
}
