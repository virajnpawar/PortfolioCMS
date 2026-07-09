import { Router } from "express";
import { authenticate, authorize } from "../../middleware/authenticate.js";

/**
 * App-level auth routes that sit ALONGSIDE the Better Auth handler (which is
 * mounted separately at /api/auth/*). These demonstrate the RBAC seams:
 *  - /me            → any authenticated admin
 *  - /owner-check   → Owner-only (proves authorize("owner") works end-to-end)
 * §12.2 / §5.2
 */
export const authRouter: Router = Router();

authRouter.get("/me", authenticate, (req, res) => {
  res.json({ data: req.admin });
});

authRouter.get("/owner-check", authenticate, authorize("owner"), (req, res) => {
  res.json({ data: { ok: true, role: req.admin?.role } });
});
