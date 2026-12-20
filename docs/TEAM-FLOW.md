# Multi-Agent Team Workflow & File Flow

This guide shows how the **`team-build`** skill (`.agents/skills/team-build/SKILL.md`), Antigravity models, and project files work together step by step.

## Quick Command (Run in Antigravity Chat)

> `/teamwork` Use the `team-build` skill (`.agents/skills/team-build/SKILL.md`) to implement `docs/specs/01-auth.md`.

---

## Step-by-Step File & Agent Flow

```text
STEP 1: YOU TRIGGER IT (1 line in Antigravity chat)
  Reads:   docs/prompts/team-workflow.md  (your saved prompt)
  Action:  "/teamwork Use the team-build skill to implement docs/specs/01-auth.md"
        │
        ▼
STEP 2: COORDINATOR — Gemini Neon (or Orchestrator)
  Reads:   • AGENTS.md                             (stack, commands, folder rules)
           • .agents/skills/team-build/SKILL.md    (team roles & model assignments)
           • .agents/rules/*.md                    (coding-style, backend, frontend, security)
           • docs/PRD.md & docs/ARCHITECTURE.md    (overall product & system design)
           • docs/specs/01-auth.md                 (target feature spec & acceptance criteria)
  Action:  Splits the work and briefs Builder, Tester, and Reviewer
        │
        ├──────────────────────────────────────────────────────────────────┐
        ▼                                                                  │
STEP 3: BUILDER — Claude Sonnet 5.5                                        │
  Reads:   • AGENTS.md & .agents/skills/build-feature/SKILL.md             │
           • .agents/rules/coding-style.md, backend.md, security.md        │
           • docs/specs/01-auth.md                                         │
           • package.json, tsconfig.json, src/lib/env.ts, src/app/routes.ts│
  Writes:  • src/features/auth/auth.test.ts  (tests FIRST — TDD)           │
           • src/features/auth/schema.ts & actions.ts                      │
           • src/lib/auth.ts                 (JWT verify middleware)       │
           • src/features/todos/*            (protected CRUD + ownership)  │
           • src/app/routes.ts               (thin route wiring)           │
        │                                                                  │
        ├───────────────────────────────────┐                              │
        ▼                                   ▼                              │
STEP 4A: TESTER — Gemini Hydrogen    STEP 4B: REVIEWER — Claude Opus 5.5   │
  Reads: • docs/specs/01-auth.md       Reads: • .agents/skills/code-review/SKILL.md
         • vitest.config.mts                  • .agents/rules/security.md  │
         • package.json                       • .agents/rules/backend.md   │
         • src/features/auth/*                • git diff (all changed files)
         • src/features/todos/*        Checks: Leaked passwordHash, missing│
         • tests/health.test.ts                401/403 checks, weak input  │
  Writes:  Edge-case tests in tests/           validation, hardcoded keys  │
  Runs:    `npm run check`                                                 │
           (tsc + eslint + vitest)                                         │
        │                                   │                              │
        └─────────────────┬─────────────────┘                              │
                          ▼                                                │
                 Any bugs or security issues? ──── YES ────────────────────┘
                          │                        (Builder fixes & re-runs)
                          NO ✅
                          │
                          ▼
STEP 5: COORDINATOR — Gemini Neon
  Reads:   • Tester's `npm run check` output
           • Reviewer's sign-off report
           • docs/specs/01-auth.md (final acceptance check)
  Action:  Reports all changed files, test results & review summary to YOU
        │
        ▼
STEP 6: YOU REVIEW & PUSH
  Runs:    `git status` → `git commit` → `git push`
  GitHub:  Reads `.github/workflows/ci.yml` → runs `npm ci`, `tsc`, `vitest`, `npm audit`
```

---

## Model Roles Summary

| Role | Model | Responsibility |
| :--- | :--- | :--- |
| **Coordinator** | `Gemini Neon` / `Orchestrator` | Reads specs, assigns tasks, tracks Definition of Done |
| **Builder** | `Claude Sonnet 5.5` | Writes tests first (TDD), implements features & thin routes |
| **Tester** | `Gemini Hydrogen` | Runs `npm run check` (`tsc` + `eslint` + `vitest`) & edge-case tests |
| **Reviewer** | `Claude Opus 5.5` | Audits `git diff` against `.agents/rules/security.md` & `code-review` skill |
