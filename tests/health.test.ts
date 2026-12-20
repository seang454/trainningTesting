import request from "supertest";
import { describe, it, expect } from "vitest";
import { createApp } from "../src/app/server.js";

describe("API integration tests", () => {
  const app = createApp();

  it("GET /api/health returns status ok", async () => {
    const res = await request(app).get("/api/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });

  it("GET /api/dashboard/summary returns summary", async () => {
    const res = await request(app).get("/api/dashboard/summary");
    expect(res.status).toBe(200);
    expect(res.body).toEqual({ totalItems: 0, status: "ready" });
  });
});
