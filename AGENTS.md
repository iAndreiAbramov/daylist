# AGENTS.md

Guidance for ZCode agents working in this repo. Read this first, then the
authoritative docs below when touching sensitive areas.

**Read before non-trivial changes:**

- `CLAUDE.md` — full project overview, commands, backend conventions
- `specs/rules/app-rules.md` — frontend FSD rules (authoritative, in Russian)
- `specs/rules/common-rules.md` and `specs/rules/review.md` — coding + review checklist
- `specs/project.md`, `specs/plan.md` — product spec and roadmap

## General working style

- Ask the owner before making non-obvious decisions; if a comment looks wrong or
  you doubt it, stop and ask instead of "fixing" it.
- Verify changes: run the relevant lint/build/test command (see below) before
  declaring a task done.

## What this is

**Daylist** — offline-first personal task/notes/finance manager. pnpm + Turborepo
monorepo, three apps + one shared package:

- `apps/landing` — Astro 5 static landing page (port 3000)
- `apps/app` — Vite + React 19 SPA, installable PWA (port 5173)
- `apps/api` — NestJS 10 + TypeORM + PostgreSQL backend (port 3001, all routes `/api`)
- `packages/common` — `@daylist/common`: shared TS interfaces/enums
  (`IUser`, `ITask`, `ICategory`, `INote`, `IFinanceEntry`, enums, response types)

## Commands (run from repo root unless noted)

```bash
pnpm dev          # all apps via turbo (TUI)
pnpm build        # build all apps
pnpm lint         # lint all apps (eslint)
pnpm format       # prettier --write across the repo

# API-specific (or use Makefile targets)
pnpm --filter api test           # jest unit tests
pnpm --filter api test:e2e       # jest-e2e
pnpm --filter api lint           # eslint --fix
pnpm migration:generate          # see Makefile / apps/api for migration cmds

make up / down                   # local Postgres via docker-compose
make migrate                     # run pending migrations
make db-reset                    # wipe volumes + re-run migrations
make seed                        # seed mock data (SEED_ENABLED=true)
```

`apps/app` and `apps/landing` have `test: "echo 'no tests'"` — there is
currently **no frontend test runner**. Frontend coverage is by manual/storybook
only; do not invent test commands for them.

## Backend (`apps/api`) — key rules

- **Serialization is opt-in.** A global `ClassSerializerInterceptor`
  (`strategy: 'excludeAll'`, `excludeExtraneousValues: true`) strips every field
  not decorated with `@Expose()`. Response DTOs in `dto/res/` must mark every
  field `@Expose()`, and controllers must return class instances
  (`plainToInstance`) so the interceptor runs.
- **Module layout:** `<module>/{dto/req, dto/res, services, strategies,
<module>.controller.ts, <module>.module.ts}`. Req DTOs `*ReqDto`
  (class-validator); Res DTOs `*ResDto` (class-transformer).
- **Money:** `FinanceEntry.amount` is bigint **cents** with entity transformers
  to/from decimal. Never store floats.
- **Config:** each config in `src/lib/config/` uses `registerAs` + Zod; validated
  at startup. See `apps/api/.env.example` for env vars. Never commit `.env`.
- **Logging:** `AppConsoleLogger` (CLS-based) + `HttpLoggerInterceptor`; level
  via `LOG_LEVEL`. Don't use `console.*` — use the Nest logger.
- **Rate limits:** 200/60s global, 5/60s on auth. Migrations live in
  `src/typeorm/migrations/`; data-source at `src/typeorm/data-source.ts`.
- **Path aliases** (jest + runtime): `@lib/*`, `@modules/*`, `@typeorm/*`,
  `@test/*` → `src/<dir>/*`.

## Frontend (`apps/app`) — key rules

**Architecture: Feature-Sliced Design.** Layers import only downward:
`app → pages → widgets → features → entities → shared`. `features/` and
`entities/` are created on demand, not upfront.

- **Public API:** each slice (except `shared/`) is imported only via its
  `index.ts`. `shared/` may be imported by direct path.
- **Exports:** named exports only — **no `export default`** anywhere (Storybook
  `meta` is the only exception). Components are arrow functions typed
  `React.FC` (exception: shadcn/ui-style primitives using `forwardRef`).
- **Naming:** slices `kebab-case`; file name matches the exported entity
  (`TaskList.tsx`, `useTasksFilter.ts`, `formatCurrency.ts`); 1 entity = 1 file;
  each component lives in its own folder with `index.ts`.
- **Navigation:** no hardcoded route strings. Page paths in
  `src/shared/routing/AppRoute.ts`, API paths in `ApiRoute.ts` (the `/api`
  prefix lives in the axios `baseURL`, so `ApiRoute` paths omit it). Always use
  `AppRoute.X()` / `ApiRoute.X()`.
- **Path alias:** `@` → `src/`; `@daylist/common` → `packages/common/src`.

### Offline-first / sync model (read before editing data flow)

The app works without auth (data in IndexedDB) and syncs to the server only when
authenticated and online. Per entity (e.g. `entities/task/`):

- `services/<Entity>LocalService.ts` — IndexedDB CRUD (`idb`)
- `services/<Entity>ApiService.ts` — server calls via `shared/api/apiClient.ts`
- `services/<Entity>SyncService.ts` — push/pull reconciliation
- `store/use<Entities>Store.ts` — Zustand store, the reactive source of truth

Shared sync plumbing: `shared/sync/` (`canSync.ts`, `useSyncStore.ts`),
`shared/db/` (`db.ts`, `deviceTrust.ts`, `localTypes.ts`),
`shared/api/apiClient.ts` (axios instance + refresh handling),
`shared/api/syncUtils.ts`. Handle edge cases: no token, offline, race conditions.

### Styling (Tailwind v4 + `@theme` tokens)

- Plain string `className` when <2 groups or no group has 3+ props; wrap in
  `clsx()` (one logical group per line) when ≥2 groups and some group has 3+.
  Use `cn()` (clsx + tailwind-merge) **only** when merging external `className`
  that may override internal classes.
- Class group order: position → display/layout → box model → visual →
  typography → animation → misc. `prettier-plugin-tailwindcss` auto-sorts.
- No arbitrary values like `[8px]` / `[1600px]` when a standard class or
  `@theme` token exists; add semantic tokens to `@theme` instead.
- Responsive breakpoints: 320 / 768 / 1024 / 1600px; max content width 1600px.

## Cross-cutting conventions

- **TypeScript strict everywhere.** No `any`, `as` casts, `@ts-ignore` /
  `@ts-expect-error` without justification (`as const` is fine). Prefer type
  guards / generics / `satisfies`; reuse types from `@daylist/common`.
- **Fire-and-forget promises** must be prefixed with `void` (`void fetchData();`).
- **Tests:** cover only pure functions (formatting, calculations, transforms).
  Do not unit-test components/hooks/routing. Backend uses jest (`*.spec.ts`).
- **Prettier:** single quotes, semicolons, 2-space indent, trailing commas,
  80 cols. Imports are auto-sorted by `@trivago/prettier-plugin-sort-imports`
  (order: third-party → `@daylist/*` → `@lib/@typeorm/@test/` → relative) — do
  not hand-order imports.
- **Pre-commit** (husky + lint-staged): `prettier --write` on staged files.
  **Pre-push:** runs `pnpm lint` — make sure it passes before pushing.
- **Git:** feature work happens on `feat/*` branches; PRs target `main`. Node
  `>=20`, package manager `pnpm@9.15.4`.
