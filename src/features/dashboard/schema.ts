// Types & validation schemas for the dashboard feature.

export interface DashboardSummary {
  totalItems: number;
  status: "ready" | "loading";
}
