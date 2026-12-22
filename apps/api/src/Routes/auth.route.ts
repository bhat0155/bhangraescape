import { Router } from "express";
import { authSession } from "../middlewares/auth";

export const devRouter = Router();

// GET /api/dev/auth-debug
devRouter.get("/auth/debug", authSession, (req, res) => {
  // Debug endpoint: only available outside production.
  if (process.env.NODE_ENV === "production") {
    return res.status(404).json({ error: "Not found" });
  }
  return res.json({
    ok: true,
    user: (req as any).user ?? null,
  });
});