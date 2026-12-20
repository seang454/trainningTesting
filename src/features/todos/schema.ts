import { AppError } from "../../lib/errors.js";

export interface CreateTodoInput {
  title: string;
}

export interface UpdateTodoInput {
  title?: string | undefined;
  completed?: boolean | undefined;
}

const MAX_TITLE_LENGTH = 200;

function assertPlainObject(body: unknown): Record<string, unknown> {
  if (typeof body !== "object" || body === null || Array.isArray(body)) {
    throw new AppError(400, "Invalid request body");
  }
  return body as Record<string, unknown>;
}

function parseTitle(value: unknown): string {
  if (typeof value !== "string") {
    throw new AppError(400, "Title must be a string");
  }

  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > MAX_TITLE_LENGTH) {
    throw new AppError(400, `Title must be between 1 and ${MAX_TITLE_LENGTH} characters`);
  }

  return trimmed;
}

export function parseCreateTodoInput(body: unknown): CreateTodoInput {
  const record = assertPlainObject(body);
  return {
    title: parseTitle(record.title),
  };
}

export function parseUpdateTodoInput(body: unknown): UpdateTodoInput {
  const record = assertPlainObject(body);
  const patch: UpdateTodoInput = {};

  if (record.title !== undefined) {
    patch.title = parseTitle(record.title);
  }

  if (record.completed !== undefined) {
    if (typeof record.completed !== "boolean") {
      throw new AppError(400, "Completed must be a boolean");
    }
    patch.completed = record.completed;
  }

  if (patch.title === undefined && patch.completed === undefined) {
    throw new AppError(400, "At least one of title or completed must be provided");
  }

  return patch;
}

export function parseTodoId(id: unknown): string {
  if (typeof id !== "string") {
    throw new AppError(400, "Invalid todo id");
  }

  const trimmed = id.trim();
  if (trimmed.length === 0) {
    throw new AppError(400, "Invalid todo id");
  }

  return trimmed;
}
