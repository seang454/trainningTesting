---
name: code-review
description: Security, architecture, and code quality review checklist before merging changes.
---

# Code Review Skill

Review changed files against this checklist:
1. **Security:** No hardcoded secrets, proper auth & ownership checks, validated inputs, safe DB queries, no PII in logs.
2. **Architecture:** Logic lives in `src/features/`, routes stay thin, no unnecessary coupling.
3. **Types & Tests:** Strict TypeScript passes (`tsc --noEmit`), tests cover happy paths and edge/error cases.
4. **AI Safety (if `src/ai/` touched):** Prompt injection defenses, least-privilege tools, evals updated.
