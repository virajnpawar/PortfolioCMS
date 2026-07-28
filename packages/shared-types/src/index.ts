/**
 * @portfolio/shared-types
 *
 * Single source of truth for the frontend/backend contract: TypeScript types and
 * Zod schemas shared by `apps/frontend` (forms, API client) and `apps/backend`
 * (request validation, service layer). If a shape crosses the network boundary,
 * it is defined here.
 */
export * from "./auth.js";
export * from "./project.js";
export * from "./taxonomy.js";
export * from "./media.js";
export * from "./analytics.js";
export * from "./share-link.js";
export * from "./api.js";
