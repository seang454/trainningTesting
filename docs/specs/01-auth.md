# Spec 01: Authentication

## Goal
Allow users to register, sign in, and access protected endpoints securely.

## Endpoints / Actions
- `POST /api/auth/register` — Validate email & password, hash password, create user.
- `POST /api/auth/login` — Verify credentials, issue session/JWT.
- `POST /api/auth/logout` — Invalidate session/token.
- `GET /api/auth/me` — Return currently authenticated user profile.

## Validation & Security Requirements
- Validate request bodies in `src/features/auth/schema.ts`.
- Never return `passwordHash` in any response.
- Rate-limit login attempts.

## Acceptance Tests (`src/features/auth/auth.test.ts`)
- Rejects invalid email or weak password with `400`.
- Registers a valid user and returns `201`.
- Rejects wrong password on login with `401`.
- Rejects unauthenticated access to `/api/auth/me` with `401`.
