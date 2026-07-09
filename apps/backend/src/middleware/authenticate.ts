import type { NextFunction, Request, Response } from "express";
import { fromNodeHeaders } from "better-auth/node";
import { auth } from "../lib/auth.js";
import { Errors } from "../lib/errors.js";
import type { Role } from "@portfolio/shared-types";

/**
 * Verifies the Better Auth session cookie and attaches `req.admin`. Every mutating
 * route sits behind this. §10.4
 */
export async function authenticate(req: Request, _res: Response, next: NextFunction): Promise<void> {
  try {
    const session = await auth.api.getSession({ headers: fromNodeHeaders(req.headers) });
    if (!session?.user) {
      next(Errors.unauthenticated());
      return;
    }
    req.admin = {
      id: session.user.id,
      email: session.user.email,
      name: session.user.name,
      role: (session.user as { role?: Role }).role ?? "editor",
    };
    next();
  } catch (err) {
    next(err);
  }
}

/**
 * Role gate. Owner-only routes use `authorize("owner")`. Must run after
 * `authenticate`. §10.4 / §5.2
 */
export function authorize(...roles: Role[]) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    if (!req.admin || !roles.includes(req.admin.role)) {
      next(Errors.forbidden());
      return;
    }
    next();
  };
}
