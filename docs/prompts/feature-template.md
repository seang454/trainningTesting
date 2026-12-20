# Feature Prompt Template

Use this prompt whenever implementing a new feature:

> Read `AGENTS.md`, `.agents/rules/security.md`, and `docs/specs/<spec-file>.md`.
> Implement the feature inside `src/features/<feature>/` using the `build-feature` skill.
> Include validation schemas, auth/ownership checks, and Vitest tests, then run lint, typecheck, and tests to verify.
