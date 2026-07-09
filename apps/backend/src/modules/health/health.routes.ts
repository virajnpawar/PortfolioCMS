import { Router } from "express";
import { prisma } from "../../lib/prisma.js";

export const healthRouter: Router = Router();

/** Liveness — no dependencies touched. */
healthRouter.get("/health", (_req, res) => {
  res.json({ status: "ok", service: "portfolio-cms-api", ts: new Date().toISOString() });
});

/** Readiness — verifies the database connection (MongoDB ping). */
healthRouter.get("/health/ready", async (_req, res) => {
  try {
    await prisma.$runCommandRaw({ ping: 1 });
    res.json({ status: "ready", db: "up" });
  } catch {
    res.status(503).json({ status: "unavailable", db: "down" });
  }
});
