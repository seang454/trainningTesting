# Backend Rules

- Keep Express routes thin in `src/app/`; place business logic in `src/features/<feature>/`.
- Validate all request params, query strings, and bodies using schemas (`schema.ts`).
- Return consistent JSON error responses with appropriate HTTP status codes.
- Use parameterized queries or an ORM for all database access—never concatenate user input into SQL.
- Write integration tests with `vitest` + `supertest` for every new endpoint.
