# Spec 01: User Auth (JWT) & Protected Todos

## Goal
Add user registration and login with hashed passwords and JWTs, protect todo write routes, and ensure users can only modify their own todos.

## Requirements
1. **User Model & Auth (`src/features/auth/`)**
   - Add a `User` model with `id`, `email`, `passwordHash`, and `createdAt`.
   - `POST /api/auth/register` — Validate email & password, hash password securely (never store plaintext), save user, return `201` (never return `passwordHash`).
   - `POST /api/auth/login` — Verify email & password hash, issue a signed JWT using `JWT_SECRET` from `src/lib/env.ts`, return `200` with `{ token }`.
2. **JWT Auth Middleware (`src/lib/auth.ts`)**
   - Verify `Authorization: Bearer <token>` header and attach authenticated `userId` to the request.
   - Return `401 Unauthorized` when missing or invalid.
3. **Protected Todos & Ownership (`src/features/todos/`)**
   - Add a `Todo` model with `id`, `title`, `completed`, `userId`, `createdAt`.
   - `GET /api/todos` — List todos.
   - `POST /api/todos` — **Protected** (requires valid JWT); sets `userId` from token.
   - `PATCH /api/todos/:id` — **Protected**; allow only if `todo.userId === req.userId` (return `403 Forbidden` otherwise).
   - `DELETE /api/todos/:id` — **Protected**; allow only if `todo.userId === req.userId` (return `403 Forbidden` otherwise).

## Workflow (TDD)
1. **Write the Vitest + Supertest tests first** covering all acceptance cases below.
2. Implement the code under `src/features/auth/`, `src/features/todos/`, `src/lib/`, and thin routes in `src/app/routes.ts`.
3. Run `npm run check` (typecheck + lint + tests) until everything is green.

## Acceptance Tests
- Register creates a user with a hashed password and never returns `passwordHash`.
- Login rejects wrong passwords with `401` and returns a valid JWT on success.
- Unauthenticated `POST`, `PATCH`, and `DELETE` on `/api/todos` return `401`.
- Authenticated user can create, update, and delete their own todo.
- Authenticated User B attempting to update or delete User A's todo returns `403`.
