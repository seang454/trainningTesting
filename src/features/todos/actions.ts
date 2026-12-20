import { randomUUID } from "node:crypto";
import { db, type Todo, type UpdateTodoPatch } from "../../db/index.js";
import { AppError } from "../../lib/errors.js";
import type { CreateTodoInput, UpdateTodoInput } from "./schema.js";

export async function listTodos(): Promise<Todo[]> {
  return db.listTodos();
}

export async function createTodo(userId: string, input: CreateTodoInput): Promise<Todo> {
  return db.createTodo({
    id: randomUUID(),
    title: input.title.trim(),
    completed: false,
    userId,
    createdAt: new Date().toISOString(),
  });
}

export async function updateTodo(
  id: string,
  userId: string,
  input: UpdateTodoInput
): Promise<Todo> {
  const existing = db.findTodoById(id);
  if (!existing) {
    throw new AppError(404, "Todo not found");
  }
  if (existing.userId !== userId) {
    throw new AppError(403, "Forbidden");
  }

  const patch: UpdateTodoPatch = {};
  if (input.title !== undefined) {
    patch.title = input.title.trim();
  }
  if (input.completed !== undefined) {
    patch.completed = input.completed;
  }

  const updated = db.updateTodo(id, patch);
  if (!updated) {
    throw new AppError(404, "Todo not found");
  }

  return updated;
}

export async function deleteTodo(
  id: string,
  userId: string
): Promise<{ deleted: true; id: string }> {
  const existing = db.findTodoById(id);
  if (!existing) {
    throw new AppError(404, "Todo not found");
  }
  if (existing.userId !== userId) {
    throw new AppError(403, "Forbidden");
  }

  const removed = db.deleteTodo(id);
  if (!removed) {
    throw new AppError(404, "Todo not found");
  }

  return { deleted: true, id };
}
