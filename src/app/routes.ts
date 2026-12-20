import { Router } from "express";
import { getDashboardSummary } from "../features/dashboard/actions.js";

export const router = Router();

// Health check endpoint
router.get("/health", (_req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

// Example feature route (keep routes thin; put business logic in src/features/)
router.get("/dashboard/summary", async (_req, res) => {
  const summary = await getDashboardSummary();
  res.json(summary);
});
