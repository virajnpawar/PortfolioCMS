import type { NextFunction, Request, Response } from "express";
import { ZodError, type ZodSchema } from "zod";
import { AppError } from "../lib/errors.js";

type Part = "body" | "query" | "params";

/**
 * Zod validation middleware. Replaces the request part with the parsed (typed,
 * coerced) value so controllers receive clean input. §10.4 / §10.5
 */
export function validate(schema: ZodSchema, part: Part = "body") {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      const parsed = schema.parse(req[part]);
      // query/params are read-only getters in Express 5; assign via defineProperty
      Object.defineProperty(req, part, { value: parsed, writable: true, configurable: true });
      next();
    } catch (err) {
      if (err instanceof ZodError) {
        const appErr = new AppError("VALIDATION_ERROR", "One or more fields are invalid.", 422);
        (appErr as AppError & { details?: unknown }).details = err.issues.map((i) => ({
          field: i.path.join("."),
          message: i.message,
        }));
        next(appErr);
        return;
      }
      next(err);
    }
  };
}
