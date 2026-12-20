---
name: build-feature
description: End-to-end workflow for implementing a feature from a spec file in docs/specs/.
---

# Build Feature Skill

1. Read `docs/PRD.md`, `docs/ARCHITECTURE.md`, and the target spec in `docs/specs/`.
2. Review `.agents/rules/security.md` and `.agents/rules/backend.md` (and `frontend.md` if UI is involved).
3. Create or update the feature module under `src/features/<feature>/`:
   - `schema.ts` (validation & types)
   - `actions.ts` (business logic & auth/ownership checks)
   - `components/` (if UI is needed)
   - `<feature>.test.ts` (unit/integration tests)
4. Wire thin routes in `src/app/`.
5. Run typecheck, lint, and `vitest` tests and fix any failures before reporting completion.
