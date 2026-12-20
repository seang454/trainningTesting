import request from "supertest";
import { beforeEach, describe, expect, it } from "vitest";
import { createApp } from "../src/app/server.js";
import { db, resetDb } from "../src/db/index.js";
import { signJwt } from "../src/lib/auth.js";

interface RegisteredUserResponse {
  id: string;
  email: string;
  createdAt: string;
}

interface TodoResponse {
  id: string;
  title: string;
  completed: boolean;
  userId: string;
  createdAt: string;
}

describe("Auth & Protected Todos API integration tests", () => {
  const app = createApp();

  beforeEach(() => {
    resetDb();
  });

  async function registerAndLogin(
    email: string,
    password = "password-123"
  ): Promise<{ user: RegisteredUserResponse; token: string }> {
    const regRes = await request(app).post("/api/auth/register").send({ email, password });
    expect(regRes.status).toBe(201);
    const user = regRes.body as RegisteredUserResponse;

    const loginRes = await request(app).post("/api/auth/login").send({ email, password });
    expect(loginRes.status).toBe(200);
    const token = (loginRes.body as { token: string }).token;
    expect(typeof token).toBe("string");

    return { user, token };
  }

  describe("POST /api/auth/register", () => {
    it("registers a user, hashes password in store, and omits passwordHash from response", async () => {
      const res = await request(app).post("/api/auth/register").send({
        email: "  Alice@Example.COM ",
        password: "my-secret-password",
      });

      expect(res.status).toBe(201);
      expect(typeof res.body.id).toBe("string");
      expect(res.body.email).toBe("alice@example.com");
      expect(typeof res.body.createdAt).toBe("string");
      expect("passwordHash" in res.body).toBe(false);

      const stored = db.findUserByEmail("alice@example.com");
      expect(stored).toBeDefined();
      expect(stored?.passwordHash).not.toBe("my-secret-password");
      expect(stored?.passwordHash).toMatch(/^scrypt\$/);
    });

    it("rejects duplicate email case-insensitively with 409", async () => {
      await request(app).post("/api/auth/register").send({
        email: "alice@example.com",
        password: "my-secret-password",
      });

      const dupRes = await request(app).post("/api/auth/register").send({
        email: "ALICE@EXAMPLE.COM",
        password: "another-password",
      });

      expect(dupRes.status).toBe(409);
      expect(dupRes.body).toEqual({ error: "Email already registered" });
    });

    it.each([
      ["invalid email", { email: "not-an-email", password: "password-123" }],
      ["short password", { email: "alice@example.com", password: "short" }],
      ["missing password", { email: "alice@example.com" }],
      ["missing email", { password: "password-123" }],
      ["array body", ["alice@example.com", "password-123"]],
      ["missing body", undefined],
    ])("rejects invalid registration payload (%s) with 400", async (_label, payload) => {
      const req = request(app).post("/api/auth/register");
      const res = payload === undefined ? await req.send() : await req.send(payload);
      expect(res.status).toBe(400);
      expect(typeof res.body.error).toBe("string");
    });
  });

  describe("POST /api/auth/login", () => {
    it("returns 200 with a valid JWT token usable on protected routes", async () => {
      const regRes = await request(app).post("/api/auth/register").send({
        email: "bob@example.com",
        password: "password-123",
      });
      expect(regRes.status).toBe(201);
      const bob = regRes.body as RegisteredUserResponse;

      const loginRes = await request(app).post("/api/auth/login").send({
        email: "BOB@example.com",
        password: "password-123",
      });
      expect(loginRes.status).toBe(200);
      expect(typeof loginRes.body.token).toBe("string");

      const createRes = await request(app)
        .post("/api/todos")
        .set("Authorization", `Bearer ${loginRes.body.token as string}`)
        .send({ title: "Bob's todo" });
      expect(createRes.status).toBe(201);
      expect(createRes.body.userId).toBe(bob.id);
    });

    it("returns 401 with constant error message on wrong password or unknown email", async () => {
      await request(app).post("/api/auth/register").send({
        email: "bob@example.com",
        password: "password-123",
      });

      const wrongPwRes = await request(app).post("/api/auth/login").send({
        email: "bob@example.com",
        password: "wrong-password",
      });
      expect(wrongPwRes.status).toBe(401);
      expect(wrongPwRes.body).toEqual({ error: "Invalid email or password" });

      const unknownRes = await request(app).post("/api/auth/login").send({
        email: "nobody@example.com",
        password: "password-123",
      });
      expect(unknownRes.status).toBe(401);
      expect(unknownRes.body).toEqual({ error: "Invalid email or password" });
    });
  });

  describe("GET /api/todos", () => {
    it("is publicly accessible without auth and lists created todos", async () => {
      const emptyRes = await request(app).get("/api/todos");
      expect(emptyRes.status).toBe(200);
      expect(emptyRes.body).toEqual({ todos: [] });

      const { token } = await registerAndLogin("alice@example.com");
      const createdRes = await request(app)
        .post("/api/todos")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Publicly visible todo" });
      expect(createdRes.status).toBe(201);

      const listRes = await request(app).get("/api/todos");
      expect(listRes.status).toBe(200);
      expect(listRes.body).toEqual({ todos: [createdRes.body] });
    });
  });

  describe("Protected todo authentication checks (401)", () => {
    it("rejects unauthenticated POST, PATCH, and DELETE with 401", async () => {
      const postRes = await request(app).post("/api/todos").send({ title: "Test" });
      expect(postRes.status).toBe(401);
      expect(postRes.body).toEqual({ error: "Unauthorized" });

      const patchRes = await request(app).patch("/api/todos/some-id").send({ completed: true });
      expect(patchRes.status).toBe(401);
      expect(patchRes.body).toEqual({ error: "Unauthorized" });

      const deleteRes = await request(app).delete("/api/todos/some-id");
      expect(deleteRes.status).toBe(401);
      expect(deleteRes.body).toEqual({ error: "Unauthorized" });
    });

    it("rejects malformed, invalid, and expired Bearer tokens with 401", async () => {
      const expiredToken = signJwt({ sub: "user-1" }, { expiresInSeconds: -10 });

      for (const authHeader of [
        "Basic abcdef",
        "Bearer malformed-token",
        "Bearer  double-space",
        `Bearer ${expiredToken}`,
      ]) {
        const res = await request(app)
          .post("/api/todos")
          .set("Authorization", authHeader)
          .send({ title: "Blocked" });
        expect(res.status).toBe(401);
        expect(res.body).toEqual({ error: "Unauthorized" });
      }
    });
  });

  describe("Authenticated todo CRUD & ownership enforcement", () => {
    it("allows User A to create, update, and delete their own todo while ignoring spoofed fields", async () => {
      const { user: userA, token: tokenA } = await registerAndLogin("alice@example.com");

      const createRes = await request(app)
        .post("/api/todos")
        .set("Authorization", `Bearer ${tokenA}`)
        .send({
          title: "  Write integration tests  ",
          userId: "spoofed-user-id",
          completed: true,
          id: "spoofed-id",
        });

      expect(createRes.status).toBe(201);
      const todo = createRes.body as TodoResponse;
      expect(todo.title).toBe("Write integration tests");
      expect(todo.userId).toBe(userA.id);
      expect(todo.completed).toBe(false);
      expect(todo.id).not.toBe("spoofed-id");
      expect(typeof todo.createdAt).toBe("string");

      const patchRes = await request(app)
        .patch(`/api/todos/${todo.id}`)
        .set("Authorization", `Bearer ${tokenA}`)
        .send({
          title: "  Updated title  ",
          completed: true,
          userId: "spoofed-user-id",
          id: "spoofed-id",
          createdAt: "1999-01-01T00:00:00.000Z",
        });

      expect(patchRes.status).toBe(200);
      expect(patchRes.body).toEqual({
        id: todo.id,
        title: "Updated title",
        completed: true,
        userId: userA.id,
        createdAt: todo.createdAt,
      });

      const deleteRes = await request(app)
        .delete(`/api/todos/${todo.id}`)
        .set("Authorization", `Bearer ${tokenA}`);

      expect(deleteRes.status).toBe(200);
      expect(deleteRes.body).toEqual({ deleted: true, id: todo.id });

      const afterDeleteList = await request(app).get("/api/todos");
      expect(afterDeleteList.status).toBe(200);
      expect(afterDeleteList.body).toEqual({ todos: [] });
    });

    it("returns 403 when User B attempts to PATCH or DELETE User A's todo and leaves it intact", async () => {
      const { token: tokenA } = await registerAndLogin("alice@example.com");
      const { token: tokenB } = await registerAndLogin("bob@example.com");

      const createRes = await request(app)
        .post("/api/todos")
        .set("Authorization", `Bearer ${tokenA}`)
        .send({ title: "Alice private task" });
      expect(createRes.status).toBe(201);
      const aliceTodo = createRes.body as TodoResponse;

      const patchRes = await request(app)
        .patch(`/api/todos/${aliceTodo.id}`)
        .set("Authorization", `Bearer ${tokenB}`)
        .send({ title: "Tampered by Bob", completed: true });
      expect(patchRes.status).toBe(403);
      expect(patchRes.body).toEqual({ error: "Forbidden" });

      const deleteRes = await request(app)
        .delete(`/api/todos/${aliceTodo.id}`)
        .set("Authorization", `Bearer ${tokenB}`);
      expect(deleteRes.status).toBe(403);
      expect(deleteRes.body).toEqual({ error: "Forbidden" });

      const listRes = await request(app).get("/api/todos");
      expect(listRes.status).toBe(200);
      expect(listRes.body).toEqual({ todos: [aliceTodo] });
    });

    it("returns 404 when updating or deleting a non-existent todo", async () => {
      const { token } = await registerAndLogin("alice@example.com");

      const patchRes = await request(app)
        .patch("/api/todos/non-existent-id")
        .set("Authorization", `Bearer ${token}`)
        .send({ completed: true });
      expect(patchRes.status).toBe(404);
      expect(patchRes.body).toEqual({ error: "Todo not found" });

      const deleteRes = await request(app)
        .delete("/api/todos/non-existent-id")
        .set("Authorization", `Bearer ${token}`);
      expect(deleteRes.status).toBe(404);
      expect(deleteRes.body).toEqual({ error: "Todo not found" });
    });

    it("returns 400 on invalid todo create/update payloads", async () => {
      const { token } = await registerAndLogin("alice@example.com");

      const badCreate = await request(app)
        .post("/api/todos")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "   " });
      expect(badCreate.status).toBe(400);

      const createRes = await request(app)
        .post("/api/todos")
        .set("Authorization", `Bearer ${token}`)
        .send({ title: "Valid task" });
      const todo = createRes.body as TodoResponse;

      const emptyPatch = await request(app)
        .patch(`/api/todos/${todo.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({});
      expect(emptyPatch.status).toBe(400);

      const badCompletedPatch = await request(app)
        .patch(`/api/todos/${todo.id}`)
        .set("Authorization", `Bearer ${token}`)
        .send({ completed: "yes" });
      expect(badCompletedPatch.status).toBe(400);
    });
  });

  describe("Malformed JSON handling", () => {
    it("returns 400 { error: 'Invalid JSON payload' } on malformed JSON request body", async () => {
      const res = await request(app)
        .post("/api/auth/register")
        .set("Content-Type", "application/json")
        .send('{"email": "bad@example.com",');

      expect(res.status).toBe(400);
      expect(res.body).toEqual({ error: "Invalid JSON payload" });
    });
  });
});
