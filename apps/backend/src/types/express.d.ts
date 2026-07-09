import type { Role } from "@portfolio/shared-types";

/** Augment Express Request with our request-scoped fields. */
declare global {
  namespace Express {
    interface Request {
      id?: string;
      admin?: {
        id: string;
        email: string;
        name: string;
        role: Role;
      };
    }
  }
}

export {};
