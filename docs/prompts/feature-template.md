# Feature Prompt Template

Copy and paste this prompt into Antigravity (or use `/teamwork`) to test the full spec-driven flow:

> Read `AGENTS.md`, `.agents/rules/security.md`, `docs/PRD.md`, and `docs/specs/01-auth.md`.
> Implement the feature using the `build-feature` skill:
> - Add a User model with register and login
> - Hash passwords and issue a JWT
> - Protect the create, update, and delete todo routes
> - Let users change only their own todos
> - Write the tests first, then make `npm run check` green
