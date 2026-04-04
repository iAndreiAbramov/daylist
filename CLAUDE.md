# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## General instructions

- always ask me if you are encountering any questions or difficult choice during the task execution;
- always check comments for correctness. If you disagree or have any doubts, stop and ask me;

## Project Overview

**Daylist** — offline-first personal task manager, notes, and finance tracker. Доступно как PWA (Progressive Web App). Works without auth in offline mode (data in IndexedDB), syncs to server when user has an account and internet connection.

## Commands

### Root (all apps via Turborepo)

```bash
pnpm dev       # Start all apps in dev mode (with TUI)
pnpm build     # Build all apps
pnpm lint      # Lint all apps
pnpm format    # Format all files with Prettier
```

### Landing (`apps/landing`)

```bash
pnpm dev       # Astro dev server on port 3000
pnpm build     # Production build
pnpm start     # Preview production build (port 3000, all interfaces)
pnpm lint      # ESLint
```

### App (`apps/app`)

```bash
pnpm dev       # Vite dev server on port 5173
pnpm build     # Production build
pnpm lint      # ESLint
```

### API app (`apps/api`)

```bash
pnpm dev           # NestJS watch mode on port 3001
pnpm build         # Compile TypeScript
pnpm test          # Jest unit tests
pnpm test:watch    # Jest in watch mode
pnpm test:cov      # Jest with coverage
pnpm test:e2e      # E2E tests (jest-e2e.json config)
pnpm lint          # ESLint with auto-fix
```

## Architecture

### Monorepo structure

- `apps/landing` — Astro 5 landing page (`daylist.com`, static, `src/pages/`)
- `apps/app` — Vite + React SPA (`app.daylist.com`)
- `apps/api` — NestJS 10 backend
- `packages/common` — shared library `@daylist/common`: TypeScript interfaces for all entities (`IUser`, `ICategory`, `ITask`, `INote`, `IFinanceEntry`), enums (`CategoryTypeEnum`, `FinanceEntryTypeEnum`), response interfaces (`ITokenPairResponse`, `IUserResponse`)
- `specs/` — project specifications

### Landing (`apps/landing`)

- Astro 5, static output (`src/pages/`, `src/layouts/`)
- Path alias: `@/*` → `./src/*`
- Tailwind CSS v4 via `@tailwindcss/vite`, TypeScript strict
- Pre-commit: husky + lint-staged runs Prettier on staged files

### App (`apps/app`)

- Vite + React SPA, доступно как PWA
- Tailwind CSS v4 via `@tailwindcss/vite` (installed)
- Planned: shadcn/ui, Radix UI, Storybook, IndexedDB for offline storage
- Architecture: Feature-Sliced Design (see `specs/app-requirements.md`)
- Layers: `app/` → `pages/` → `widgets/` → `features/` → `entities/` → `shared/` (import only downward)
- `features/` and `entities/` layers are created on demand, not upfront
- Each slice has a public API via `index.ts`; imports go through it (except `shared/`)
- Slice names in `kebab-case`, file names match exported entity

### Backend (`apps/api`)

- NestJS with Express, all routes prefixed `/api`, CORS enabled
- Port: `PORT` env var or 3001
- PostgreSQL + TypeORM configured (`DatabaseModule`, `synchronize: false`)
- Entities: `User`, `Category`, `Task`, `Note`, `FinanceEntry`, `RefreshToken` (first five implement interfaces from `@daylist/common`)
- Migrations: `apps/api/src/typeorm/migrations/`, data-source: `apps/api/src/typeorm/data-source.ts`
- `SeedService` seeds mock data (user, categories, tasks, notes, finance entries) on startup when `SEED_ENABLED=true`; idempotent — skips if seed user already exists
- Config files in `src/lib/config/`: `auth.config.ts`, `seed.config.ts`, `logger.config.ts` — each uses `registerAs` + Zod schema for validation at startup
- Config: `apps/api/.env.example` (vars: `DATABASE_URL`, `JWT_SECRET`, `JWT_ACCESS_EXPIRES_IN`, `JWT_REFRESH_EXPIRES_IN`, `PORT`, `SEED_ENABLED`, `LOG_LEVEL`)
- Rate limiting via `ThrottlerModule`: 200 req / 60s globally; 5 req / 60s on auth endpoints
- Global exception filters: `AllExceptionsFilter` (non-HTTP), `HttpExceptionFilter` (HTTP)
- Logger: `LoggerModule` with `AppConsoleLogger` (CLS-based) and `HttpLoggerInterceptor`; level controlled by `LOG_LEVEL` env var
- `FinanceEntry.amount` stored as bigint (cents) with entity transformer converting to/from decimal

### UI requirements

- Responsive breakpoints: 320px, 768px, 1024px, 1600px
- Max content width: 1600px (centered with side margins above that)
- Single color scheme: neutral mid-tone palette, easy on the eyes (neither fully light nor dark)
- Todo list: drag-and-drop, nested subtasks via drag

### Code style

- Prettier: single quotes, semicolons, 2-space indent, trailing commas, 80-char width
- TypeScript strict mode in all apps
- Pre-commit hook (husky + lint-staged): runs `prettier --write` on staged `ts,tsx,js,jsx,mjs,json,md,astro` files

### File naming conventions

- If a file exports or is centred around a single entity/class/type, the file name must match that entity's name (case-insensitive, e.g. `user.entity.ts` for `User`, `makeQueryBuilder.ts` for `makeQueryBuilder`)
- Utility files follow a **1 function = 1 file** rule: each utility function lives in its own file named after that function

### NestJS module structure

Each module follows this directory layout:

```
<module>/
├── dto/
│   ├── req/   # Request DTOs — validated with class-validator, named *ReqDto
│   └── res/   # Response DTOs — serialized with class-transformer, named *ResDto, all fields marked @Expose()
├── services/  # Service files and their spec files
├── strategies/
├── <module>.controller.ts
└── <module>.module.ts
```

### Serialization

- Global `ClassSerializerInterceptor` is configured with `strategy: 'excludeAll'` and `excludeExtraneousValues: true`
- **Only fields explicitly decorated with `@Expose()` appear in API responses** — all other fields are stripped
- Response DTOs (in `dto/res/`) must mark every field with `@Expose()`
- Controllers return class instances (use `plainToInstance` when needed) so the interceptor can apply serialization
