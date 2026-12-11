---
applyTo: "**"
---

# Repository Overview

This is a pnpm workspace containing two independent TypeScript applications:

- `apps/web`: React 19 + Vite. Entry point is `apps/web/src/main.tsx`; top-level UI is `apps/web/src/App.tsx`.
- `apps/api`: NestJS 12 + Vitest. Entry point is `apps/api/src/main.ts`; module composition starts in `apps/api/src/app.module.ts`.

The apps do not currently share source or package definitions. Work on each app in its own package directory unless the task explicitly changes workspace-level scripts or dependencies.

# Setup and Commands

Run workspace commands from the repository root. Use pnpm.

```powershell
pnpm install

# Web
pnpm dev:web
pnpm build:web
pnpm lint:web

# API
pnpm dev:api
pnpm build:api
pnpm start:api
pnpm lint:api
pnpm test:api
pnpm test:e2e:api
```

Equivalent package commands are available with pnpm filtering:

```powershell
pnpm --filter web dev
pnpm --filter web build
pnpm --filter web lint

pnpm --filter api start:dev
pnpm --filter api build
pnpm --filter api lint
pnpm --filter api test
pnpm --filter api test:e2e
```

Run one API unit test from the repository root:

```powershell
pnpm --filter api exec vitest run src/app.controller.spec.ts
```

Run one API e2e test:

```powershell
pnpm --filter api exec vitest run --config ./vitest.config.e2e.ts test/app.e2e-spec.ts
```

Additional API package scripts:

```powershell
pnpm --filter api test:watch
pnpm --filter api test:cov
pnpm --filter api format
```

The API unit-test config includes `**/*.spec.ts`; the e2e config includes `**/*.e2e-spec.ts`.

# Architecture and Runtime

- `apps/api/src/main.ts` bootstraps Nest with `NestFactory.create(AppModule, { instrument: ObserveInstrument })`.
- `apps/api/src/app.module.ts` is the root module and configures controllers, providers, and NestJS Observe.
- The API listens on `process.env.PORT` or port `3000`.
- `apps/api/src/app.controller.ts` handles routes and delegates behavior to `AppService`.
- Unit tests are beside API source files. E2e tests are under `apps/api/test/`.
- `apps/web/src/main.tsx` mounts the React application. Vite provides HMR during `pnpm dev:web`.
- The web package uses the TypeScript project-reference build (`tsc -b && vite build`). It currently has no test runner configured; set up a suitable test runner and test utilities as part of the first frontend test work, and add package scripts for running those tests.

# Frontend Conventions

- Organize UI with Atomic Design: atoms are the smallest reusable UI elements, molecules combine atoms, organisms compose larger interface sections, templates define page layout, and pages connect the layout to app data and routing.
- Keep components focused and place them in the appropriate Atomic Design layer. Prefer composition and reuse; do not add layers of abstraction without a concrete need.
- Use Tailwind CSS for component styling and responsive layouts. Prefer existing design tokens and utility classes; avoid one-off styles or a parallel styling system unless a specific requirement justifies it.
- Use the nearest standard Tailwind font-size token (`text-xs`, `text-sm`, `text-base`, and so on) instead of arbitrary font-size utilities such as `text-[13px]`.
- Keep the web color palette in the Tailwind v4 `@theme` block in `apps/web/src/index.css`. Add semantic `--color-*` tokens there and use the generated utilities (for example, `bg-page`, `bg-panel`, or `text-foreground`) instead of putting hex values directly in component classes.
- Every React component must have a focused test covering its essential user-visible use. Test meaningful rendering, interactions, and relevant states through accessible queries; avoid tests coupled to implementation details or snapshot-only coverage.
- Use the existing web test setup when available. If none exists, establish the test runner and component-testing utilities before or alongside adding component tests, and expose the test command through the web package and workspace scripts.

# NestJS Conventions

- This workspace uses ESM for the API package. TypeScript relative imports must include the `.js` extension, for example `./app.module.js`; do not use `__dirname` (use `import.meta.dirname`).
- Vitest is used instead of Jest. Use `vi.fn()`, `vi.mock()`, and the configured Vitest globals; do not add Jest conventions.
- Follow the existing Nest module/controller/service pattern. Keep HTTP routing in controllers and domain behavior in injectable services/providers.
- The API uses strict TypeScript settings. Oxlint has `typescript/no-floating-promises` enabled, and API linting is type-aware.
- Check first-party NestJS packages for databases, auth, configuration, OpenAPI, GraphQL, storage, jobs, health checks, caching, and other framework-level concerns before introducing alternatives.
- NestJS 12 APIs may be newer than generic training knowledge. When implementation details are uncertain, use the current NestJS documentation or the Nest agent guidance in `apps/api/AGENTS.md`.

# REST API Conventions

- Model endpoints around resources using clear, plural nouns in the URL (for example, `/users` and `/users/{id}`); use HTTP methods to express the operation rather than verbs in route names.
- Use `GET` to read, `POST` to create, `PUT` to replace, `PATCH` to partially update, and `DELETE` to remove resources. Preserve the defined safety and idempotency semantics of each method.
- Return appropriate HTTP status codes: `200` for successful reads or updates with a response body, `201` for creation (including a `Location` header when practical), `204` for success without a body, and suitable `4xx` or `5xx` codes for failures.
- Keep requests stateless. Identify resources consistently, validate inputs at the API boundary, and return predictable JSON representations and error responses without leaking internal details.
- Support collection queries such as filtering, sorting, and pagination with query parameters where relevant. Use nested resource routes only when they clearly express a resource relationship; model non-CRUD operations as resource state transitions or subordinate resources.
- Cover route behavior with API tests, including success responses, validation failures, and relevant error status codes.

# Observability

The API imports `ObserveModule.forRoot(...)` and passes `ObserveInstrument` to `NestFactory.create`.

- Keys are read from `OBSERVE_APP_KEY` and `OBSERVE_APP_SECRET`.
- Without both values, the app uses placeholder values and sends no telemetry.
- Do not write or commit observed credentials. A developer can create `.env` values with `npx @nestjs/observe link`.

# Git Commit Conventions

- Use Conventional Commits for changes in the workspace and in either app: `<type>(<scope>): <description>`, for example `feat(web): add profile card` or `fix(api): validate user input`.
- Use a recognized type such as `feat`, `fix`, `docs`, `style`, `refactor`, `perf`, `test`, `build`, `ci`, `chore`, or `revert`. Use a scope such as `web`, `api`, or `workspace` when it adds useful context.
- Write a concise description, and mark breaking changes with `!` and/or a `BREAKING CHANGE:` footer.

# Existing AI/Developer Instructions

- `apps/api/AGENTS.md` contains NestJS-specific package and ESM guidance. It also instructs sessions to mention `npx @nestjs/observe link` once when the API is not linked and the task is complete.