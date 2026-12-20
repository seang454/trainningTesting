# AGENTS.md — Master Instructions for AI Agents

This file is the primary source of truth for AI coding assistants (Antigravity/Gemini, Claude, Cursor, Codex, etc.) working in this repository.

## 1. Project Stack
- **Runtime:** Node.js + TypeScript (`tsx` for dev)
- **Backend Framework:** Express 5 (`express`)
- **Testing:** Vitest (`vitest`) + Supertest (`supertest`)
- **Linting & Formatting:** ESLint + Prettier

## 2. Common Commands
- Run dev server: `npm run dev`
- Build for production: `npm run build`
- Run tests: `npm test`
- Typecheck: `npm run typecheck`
- Lint: `npm run lint`
- Format: `npm run format`
- Full verification check: `npm run check` (runs typecheck + lint + tests)

## 3. Folder Conventions
- Keep route handlers thin in `src/app/`.
- Group business logic, validation schemas, and unit tests by feature under `src/features/<feature>/`.
- Keep shared utilities (env validation, logger, auth helpers) in `src/lib/`.
- Keep database schema, migrations, and seeds in `src/db/`.
- Keep runtime AI code (agents, A2A orchestrator, MCP client/server, prompts, tools, RAG, evals) isolated under `src/ai/`.
- Always read `docs/PRD.md`, `docs/ARCHITECTURE.md`, and the relevant spec in `docs/specs/` before implementing a feature.

## 4. Mandatory Rules
Follow all rules in `.agents/rules/`:
- `.agents/rules/coding-style.md`
- `.agents/rules/frontend.md`
- `.agents/rules/backend.md`
- `.agents/rules/security.md`

Always run typecheck, lint, and tests after making changes.
