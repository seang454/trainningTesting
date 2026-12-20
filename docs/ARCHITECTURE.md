# Architecture Overview

## 1. Tech Stack
- **Backend:** Express 5 + TypeScript (`tsx`)
- **Testing:** Vitest + Supertest
- **Database & Cache:** PostgreSQL + Redis (via `docker-compose.yml`)
- **AI Layer (Optional):** `src/ai/` — provider-agnostic (Gemini, Claude, OpenAI)

## 2. Folder Layout
- `src/app/` — Thin HTTP routes / controllers
- `src/features/` — Vertical slices (components, actions, schemas, unit tests)
- `src/db/` — Database schema, migrations, seeds
- `src/lib/` — Shared utilities (`env.ts`, logger, auth helpers)
- `src/ai/` — Optional runtime AI engine (agents, A2A orchestrator, MCP, prompts, tools, RAG, evals)

## 3. Data Model (Draft)
- `User` (`id`, `email`, `passwordHash`, `role`, `createdAt`)
- <!-- Add your domain entities here -->

## 4. Security & Reliability
- All secrets loaded from environment variables and validated at startup.
- Input validation on every endpoint; parameterized DB queries only.
- CI runs lint, typecheck, tests, and dependency audits on every PR.
