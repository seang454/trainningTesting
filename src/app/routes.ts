import { Router } from "express";
import { loginUser, registerUser } from "../features/auth/actions.js";
import { parseLoginInput, parseRegisterInput } from "../features/auth/schema.js";
import { getDashboardSummary } from "../features/dashboard/actions.js";
import { createTodo, deleteTodo, listTodos, updateTodo } from "../features/todos/actions.js";
import {
  parseCreateTodoInput,
  parseTodoId,
  parseUpdateTodoInput,
} from "../features/todos/schema.js";
import { requireAuth } from "../lib/auth.js";
import { AppError } from "../lib/errors.js";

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

// Auth routes
router.post("/auth/register", async (req, res) => {
  const input = parseRegisterInput(req.body);
  const user = await registerUser(input);
  res.status(201).json(user);
});

router.post("/auth/login", async (req, res) => {
  const input = parseLoginInput(req.body);
  const result = await loginUser(input);
  res.status(200).json(result);
});

// Todo routes
router.get("/todos", async (_req, res) => {
  const todos = await listTodos();
  res.status(200).json({ todos });
});

router.post("/todos", requireAuth, async (req, res) => {
  if (!req.userId) {
    throw new AppError(401, "Unauthorized");
  }
  const input = parseCreateTodoInput(req.body);
  const todo = await createTodo(req.userId, input);
  res.status(201).json(todo);
});

router.patch("/todos/:id", requireAuth, async (req, res) => {
  if (!req.userId) {
    throw new AppError(401, "Unauthorized");
  }
  const id = parseTodoId(req.params.id);
  const input = parseUpdateTodoInput(req.body);
  const todo = await updateTodo(id, req.userId, input);
  res.status(200).json(todo);
});

router.delete("/todos/:id", requireAuth, async (req, res) => {
  if (!req.userId) {
    throw new AppError(401, "Unauthorized");
  }
  const id = parseTodoId(req.params.id);
  const result = await deleteTodo(id, req.userId);
  res.status(200).json(result);
});
