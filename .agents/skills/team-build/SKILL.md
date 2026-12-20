---
name: team-build
description: Multi-agent team workflow with assigned Antigravity models for building, testing, and reviewing a feature spec.
---

# Team Build Skill

Use this team roster and workflow when running `/teamwork` on a spec in `docs/specs/`:

## 1. Team Roster & Recommended Models
- **Coordinator (Lead / Architect):** `Gemini Neon` (or `Orchestrator`)
  - Reads `AGENTS.md`, `docs/PRD.md`, `docs/ARCHITECTURE.md`, and the target spec in `docs/specs/`.
  - Assigns tasks and ensures all acceptance criteria are met before reporting done.
- **builder:** `Claude Sonnet 5.5` (or `Gemini Carbon`)
  - Owns `src/features/<feature>/` and thin route wiring in `src/app/routes.ts`.
  - Follows TDD (writes tests first when specified) and `.agents/rules/backend.md`.
- **tester:** `Gemini Hydrogen` (or `Gemini Helium`)
  - Owns integration/edge-case tests in `tests/` and runs `npm run check` (`typecheck`, `lint`, `vitest`).
  - Reports any failing tests or edge cases back to `builder`.
- **reviewer:** `Claude Opus 5.5`
  - Reviews `git diff` using `.agents/skills/code-review/SKILL.md` and `.agents/rules/security.md`.
  - Flags security issues (missing auth/ownership checks, leaked secrets, unvalidated input) back to `builder`.

## 2. Definition of Done
1. All acceptance criteria in the target `docs/specs/*.md` file are implemented.
2. `reviewer` signs off with zero critical security or architecture issues.
3. `npm run check` (`typecheck` + `lint` + `vitest`) passes with zero errors.
