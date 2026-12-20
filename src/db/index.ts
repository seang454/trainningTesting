// Database client (in-memory store with DbClient compatibility for scripts/seed.ts).
import { env } from "../lib/env.js";
import { AppError } from "../lib/errors.js";
import { logger } from "../lib/logger.js";

export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: string;
}

export type PublicUser = Omit<User, "passwordHash">;

export interface Todo {
  id: string;
  title: string;
  completed: boolean;
  userId: string;
  createdAt: string;
}

export interface UpdateTodoPatch {
  title?: string | undefined;
  completed?: boolean | undefined;
}

export interface DbClient {
  isConnected: boolean;
  connect: () => Promise<void>;
  disconnect: () => Promise<void>;
  createUser: (user: User) => User;
  findUserByEmail: (email: string) => User | undefined;
  findUserById: (id: string) => User | undefined;
  listTodos: () => Todo[];
  findTodoById: (id: string) => Todo | undefined;
  createTodo: (todo: Todo) => Todo;
  updateTodo: (id: string, patch: UpdateTodoPatch) => Todo | undefined;
  deleteTodo: (id: string) => boolean;
  reset: () => void;
}

const users = new Map<string, User>();
const todos = new Map<string, Todo>();

export const db: DbClient = {
  isConnected: false,
  async connect() {
    if (!env.DATABASE_URL) {
      logger.warn("DATABASE_URL is not set; skipping database connection.");
      return;
    }
    this.isConnected = true;
    logger.info("Database connected.");
  },
  async disconnect() {
    this.isConnected = false;
    logger.info("Database disconnected.");
  },
  createUser(user: User): User {
    const normalizedEmail = user.email.trim().toLowerCase();
    for (const existing of users.values()) {
      if (existing.email === normalizedEmail) {
        throw new AppError(409, "Email already registered");
      }
    }
    const record: User = { ...user, email: normalizedEmail };
    users.set(record.id, record);
    return { ...record };
  },
  findUserByEmail(email: string): User | undefined {
    const normalizedEmail = email.trim().toLowerCase();
    for (const user of users.values()) {
      if (user.email === normalizedEmail) {
        return { ...user };
      }
    }
    return undefined;
  },
  findUserById(id: string): User | undefined {
    const user = users.get(id);
    return user ? { ...user } : undefined;
  },
  listTodos(): Todo[] {
    return Array.from(todos.values(), (todo) => ({ ...todo }));
  },
  findTodoById(id: string): Todo | undefined {
    const todo = todos.get(id);
    return todo ? { ...todo } : undefined;
  },
  createTodo(todo: Todo): Todo {
    const record: Todo = { ...todo };
    todos.set(record.id, record);
    return { ...record };
  },
  updateTodo(id: string, patch: UpdateTodoPatch): Todo | undefined {
    const existing = todos.get(id);
    if (!existing) {
      return undefined;
    }
    const updated: Todo = {
      ...existing,
      ...(patch.title !== undefined ? { title: patch.title } : {}),
      ...(patch.completed !== undefined ? { completed: patch.completed } : {}),
    };
    todos.set(id, updated);
    return { ...updated };
  },
  deleteTodo(id: string): boolean {
    return todos.delete(id);
  },
  reset(): void {
    users.clear();
    todos.clear();
  },
};

export function resetDb(): void {
  db.reset();
}
