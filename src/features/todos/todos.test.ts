import { beforeEach, describe, expect, it } from "vitest";
import { db, resetDb } from "../../db/index.js";
import { AppError } from "../../lib/errors.js";
import { createTodo, deleteTodo, listTodos, updateTodo } from "./actions.js";
import { parseCreateTodoInput, parseTodoId, parseUpdateTodoInput } from "./schema.js";

function expectAppError(fn: () => unknown, statusCode: number): void {
  try {
    fn();
    expect.fail(`Expected AppError(${statusCode}) to be thrown`);
  } catch (err) {
    expect(err).toBeInstanceOf(AppError);
    if (err instanceof AppError) {
      expect(err.statusCode).toBe(statusCode);
    }
  }
}

async function expectAsyncAppError(
  promise: Promise<unknown>,
  statusCode: number,
  message?: string
): Promise<void> {
  try {
    await promise;
    expect.fail(`Expected async AppError(${statusCode}) to be rejected`);
  } catch (err) {
    expect(err).toBeInstanceOf(AppError);
    if (err instanceof AppError) {
      expect(err.statusCode).toBe(statusCode);
      if (message !== undefined) {
        expect(err.message).toBe(message);
      }
    }
  }
}

describe("todos schemas", () => {
  describe("parseCreateTodoInput", () => {
    it("trims valid title", () => {
      expect(parseCreateTodoInput({ title: "  Buy milk  " })).toEqual({ title: "Buy milk" });
    });

    it.each([
      null,
      undefined,
      [],
      "Buy milk",
      42,
      {},
      { title: "" },
      { title: "   " },
      { title: 123 },
      { title: null },
      { title: "a".repeat(201) },
    ])("rejects invalid create todo input (%j) with 400", (body) => {
      expectAppError(() => parseCreateTodoInput(body), 400);
    });
  });

  describe("parseUpdateTodoInput", () => {
    it("accepts trimmed title, boolean completed, or both", () => {
      expect(parseUpdateTodoInput({ title: "  Updated  " })).toEqual({ title: "Updated" });
      expect(parseUpdateTodoInput({ completed: true })).toEqual({ completed: true });
      expect(parseUpdateTodoInput({ title: "  Done  ", completed: false })).toEqual({
        title: "Done",
        completed: false,
      });
    });

    it("omits undefined optional properties", () => {
      const parsed = parseUpdateTodoInput({ title: "Only title" });
      expect(Object.prototype.hasOwnProperty.call(parsed, "completed")).toBe(false);
    });

    it.each([
      null,
      undefined,
      [],
      "Updated",
      {},
      { title: "" },
      { title: "   " },
      { title: "a".repeat(201) },
      { title: 123 },
      { completed: "true" },
      { completed: 1 },
      { completed: null },
      { title: undefined, completed: undefined },
    ])("rejects invalid update todo input (%j) with 400", (body) => {
      expectAppError(() => parseUpdateTodoInput(body), 400);
    });
  });

  describe("parseTodoId", () => {
    it("returns trimmed non-empty todo id", () => {
      expect(parseTodoId("todo-123")).toBe("todo-123");
      expect(parseTodoId("  todo-123  ")).toBe("todo-123");
    });

    it.each(["", "   ", undefined, null, 123, ["todo-1"]])(
      "rejects invalid todo id (%j) with 400",
      (id) => {
        expectAppError(() => parseTodoId(id), 400);
      }
    );
  });
});

describe("todos actions", () => {
  beforeEach(() => {
    resetDb();
  });

  it("creates a todo with trimmed title, completed=false, and lists it", async () => {
    const created = await createTodo("user-1", { title: "  Write tests  " });

    expect(typeof created.id).toBe("string");
    expect(created.id.length).toBeGreaterThan(0);
    expect(created.title).toBe("Write tests");
    expect(created.completed).toBe(false);
    expect(created.userId).toBe("user-1");
    expect(typeof created.createdAt).toBe("string");

    const all = await listTodos();
    expect(all).toEqual([created]);
  });

  it("updates own todo title and completed while keeping userId immutable", async () => {
    const created = await createTodo("user-1", { title: "Initial" });

    const updated = await updateTodo(created.id, "user-1", {
      title: "  Refined  ",
      completed: true,
    });

    expect(updated.id).toBe(created.id);
    expect(updated.title).toBe("Refined");
    expect(updated.completed).toBe(true);
    expect(updated.userId).toBe("user-1");
    expect(updated.createdAt).toBe(created.createdAt);
  });

  it("throws 404 when updating or deleting a non-existent todo", async () => {
    await expectAsyncAppError(
      updateTodo("missing-id", "user-1", { completed: true }),
      404,
      "Todo not found"
    );
    await expectAsyncAppError(deleteTodo("missing-id", "user-1"), 404, "Todo not found");
  });

  it("throws 403 when another user attempts to update or delete a todo and leaves it intact", async () => {
    const created = await createTodo("user-a", { title: "User A task" });

    await expectAsyncAppError(
      updateTodo(created.id, "user-b", { title: "Hijacked", completed: true }),
      403,
      "Forbidden"
    );

    const afterUpdateAttempt = db.findTodoById(created.id);
    expect(afterUpdateAttempt).toEqual(created);

    await expectAsyncAppError(deleteTodo(created.id, "user-b"), 403, "Forbidden");

    const afterDeleteAttempt = db.findTodoById(created.id);
    expect(afterDeleteAttempt).toEqual(created);
  });

  it("deletes own todo and removes it from store", async () => {
    const created = await createTodo("user-a", { title: "To delete" });
    const res = await deleteTodo(created.id, "user-a");

    expect(res).toEqual({ deleted: true, id: created.id });
    expect(await listTodos()).toEqual([]);
  });
});
