// Business logic for the dashboard feature.
import type { DashboardSummary } from "./schema.js";

export async function getDashboardSummary(): Promise<DashboardSummary> {
  return {
    totalItems: 0,
    status: "ready",
  };
}
