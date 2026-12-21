# Copilot instructions

## Repository structure

- `frontend/` is the React 19, TypeScript, Vite client. Keep UI, routing, and browser-only behavior here.
- `backend/` is the Express 5, TypeScript API. Route handlers live in `backend/src/routes/`, shared request middleware in `backend/src/middleware/`, database access in `backend/src/lib/`, and scheduled work in `backend/src/jobs/`.
- `backend/prisma/` owns the PostgreSQL data model and migrations. Keep tenant relationships and tenant-scoped queries consistent with the Prisma schema.
- The frontend and backend are separate npm applications with independent manifests and lockfiles. Run commands from the relevant application directory.

## Coding standards

- Follow the existing TypeScript and formatting conventions. Keep strict typing enabled; avoid `any`, unsafe casts, and duplicated business logic.
- Validate all API input at the backend boundary with Zod. Treat browser validation as usability only, never as authorization.
- Keep public API behavior stable unless a change is required to close a security or correctness issue. Return explicit, appropriately scoped HTTP errors for rejected operations.
- Read configuration and secrets from environment variables. Never add credentials, tokens, private URLs, or production data to source, logs, tests, or examples.
- Keep authorization decisions on the backend. Derive identity, role, and tenant scope from the verified JWT; do not trust role or tenant values supplied by the client.
- Make database writes that maintain related records or inventory invariants transactional. Scope database reads and writes to the authenticated tenant.
- Prefer small route and component changes that reuse existing middleware and helpers. Do not introduce dependencies or new architectural layers without a concrete need.

## Error handling

- Validate and report malformed input as a client error; do not turn validation failures into generic server errors.
- Handle errors from asynchronous route and job work explicitly. Log server-side failures without exposing stack traces, credentials, or internal exception messages to clients.
- Use the shared Express error middleware for uncaught request errors and return stable, non-sensitive response messages.
- Fail closed when authentication, authorization, tenant scope, or required configuration cannot be established.

## Tests and validation

- Add focused regression tests for new behavior and critical failure paths. Backend tests use Node's built-in test runner via `npm test` from `backend/`; do not require a live database for tests that exercise rejected requests.
- Run `npm test` and `npm run build` in `backend/` for backend changes.
- Run `npm run lint` and `npm run build` in `frontend/` for frontend changes.
- Keep frontend lint clean and backend TypeScript compilation successful. If an environment-dependent check cannot run, report that limitation rather than implying it passed.
