# Security Rules

- **Secrets:** Never commit `.env`, API keys, tokens, or passwords. Validate required env vars at startup in `src/lib/env.ts`.
- **MCP Config:** Never hardcode secrets in `.agents/mcp_config.json`; use environment variable references.
- **Auth & Authorization:** Verify both authentication (logged in) and authorization (resource ownership / role) on every protected endpoint.
- **Input Validation:** Treat all user input, external API responses, RAG documents, and MCP tool outputs as untrusted.
- **AI & Tool Safety:** Apply least-privilege permissions to `src/ai/tools/` and `src/ai/mcp/`. Require explicit confirmation before destructive actions.
- **Logging:** Never log passwords, session tokens, API keys, or sensitive PII.
