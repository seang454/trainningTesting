# trainningTesting

A production-ready, AI-native **Express 5 + TypeScript + Vitest + Supertest** starter template designed for spec-driven development and multi-agent collaboration.

---

## Quick Start

```powershell
# 1. Install dependencies
npm install

# 2. Copy environment template (optional for local DB/Redis)
Copy-Item .env.example .env

# 3. Start local Postgres & Redis (optional, requires Docker)
docker compose up -d

# 4. Run dev server (http://localhost:3000/api/health)
npm run dev
```

## Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Start development server with hot reload (`tsx watch`) |
| `npm run build` | Compile TypeScript to `dist/` |
| `npm start` | Run compiled production build (`dist/app/server.js`) |
| `npm run typecheck` | Run strict TypeScript typechecking (`tsc --noEmit`) |
| `npm run lint` | Run ESLint across the codebase |
| `npm run format` | Format files with Prettier |
| `npm test` | Run Vitest + Supertest suite |
| `npm run test:watch` | Run Vitest in watch mode |

---

## Production Development Flow

```text
STAGE 1: PLAN & SPEC (Human + AI)
  ├── docs/PRD.md               → Define app goals, users, MVP scope
  ├── docs/ARCHITECTURE.md      → Define stack, DB tables, API design
  └── docs/specs/01-auth.md     → Write 1 short spec per feature
          │
          ▼
STAGE 2: AI CONTEXT & GUARDRAILS (Auto-loaded by AI tools)
  ├── AGENTS.md & CLAUDE.md     → Stack, commands, folder conventions
  ├── .agents/rules/*.md        → Coding style, backend, frontend & security rules
  ├── .agents/skills/*/SKILL.md → Reusable build-feature & code-review playbooks
  └── .agents/mcp_config.json   → Dev-time MCP tools (GitHub, DB, Figma)
          │
          ▼
STAGE 3: BUILD (Use `/plan` or `/teamwork` on a new Git branch)
  ├── src/features/<name>/      → schema.ts (validation), actions.ts (logic), *.test.ts
  ├── src/app/                  → Thin Express routes (server.ts, routes.ts)
  ├── src/db/ & src/lib/        → DB client, env.ts validation, logger.ts
  └── src/ai/ (optional)        → Only if your live app has AI/RAG/MCP/A2A features
          │
          ▼
STAGE 4: VERIFY LOCALLY (Before every commit)
  ├── npm run typecheck         → Strict TypeScript check
  ├── npm run lint              → ESLint code quality check
  ├── npm test                  → Vitest + Supertest (src/ + tests/)
  └── Security review           → Check .agents/rules/security.md & code-review skill
          │
          ▼
STAGE 5: GIT & AUTOMATED CI
  ├── git checkout -b feat/...  → Work on feature branches
  ├── Pull Request on GitHub    → Triggers .github/workflows/ci.yml
  └── CI runs                   → npm ci → typecheck → vitest → npm audit
          │
          ▼
STAGE 6: PRODUCTION DEPLOY
  ├── Environment secrets       → Set real .env keys in your cloud dashboard (never in Git)
  ├── Database & Cache          → Managed Postgres + Redis (local dev uses docker-compose.yml)
  └── Deploy app                → Cloud Run / Railway / Render / AWS / VPS (npm run build → npm start)
```

---

## Project Structure

```text
trainningTesting/
├── AGENTS.md                           # [Stage 2] Master AI instructions (Antigravity, Cursor, Codex)
├── CLAUDE.md                           # [Stage 2] Points Claude Code to AGENTS.md
├── .agents/                            # [Stage 2] Auto-discovered AI rules, skills, hooks & MCP config
├── docs/                               # [Stage 1] PRD, architecture, prompt templates & feature specs
├── src/
│   ├── app/                            # [Stage 3] Express 5 bootstrap & thin routes
│   ├── features/                       # [Stage 3] Feature modules (auth, dashboard, ...)
│   ├── components/ui/                  # [Stage 3] Shared UI primitives (if adding a frontend)
│   ├── db/                             # [Stage 3] Database client & schema
│   ├── lib/                            # [Stage 3] Shared helpers (env.ts, logger.ts)
│   └── ai/                             # [Optional] Runtime AI engine (agents, A2A, MCP, RAG, evals)
├── tests/                              # [Stage 4] Integration & E2E tests
├── scripts/                            # One-off helper scripts (DB seed, migrations)
├── public/                             # Static web assets
├── .github/workflows/ci.yml            # [Stage 5] Automated CI pipeline
├── docker-compose.yml                  # [Stage 6] Local Postgres + Redis
├── .env.example                        # [Stage 6] Environment variable template
└── uv-guide.md                         # Reference guide for Python's uv & uvx tools
```

---

## Additional Reference
- See [uv-guide.md](./uv-guide.md) for the complete Python `uv` & `uvx` command reference.
