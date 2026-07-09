# Portfolio CMS

Self-hosted, full-stack portfolio website + purpose-built, block-based CMS for a single
creative professional. A fast, SEO-first public site backed by a Notion-style content
builder, first-party analytics, and secure shareable links for unpublished work.

> Planning docs live in [`docs/`](./docs) (PRD, Technology Stack, Design System, Guidelines).

## Stack (Phase 0 foundation)

| Layer | Choice |
|---|---|
| Monorepo | pnpm workspaces + Turborepo |
| Frontend | Next.js 15 (App Router) + React 19 + Tailwind + shadcn/ui |
| Backend | Node + Express 5 + TypeScript (modular monolith) |
| Auth | **Better Auth** (self-hosted, tables in our Postgres) |
| ORM / DB | Prisma + PostgreSQL 16+ |
| Media | Cloudflare R2 (S3-compatible) |
| Cache / Rate limit | Redis (optional in dev; required in prod) |
| Email | Resend |
| Hosting | Vercel (frontend) · Railway (API + Postgres) |

## Layout

```
apps/
  frontend/        Next.js public site + admin dashboard
  backend/         Express REST API (modular monolith)
packages/
  shared-types/    Shared TS types + Zod schemas (frontend/backend contract)
  config/          Shared ESLint / Prettier / tsconfig presets
docs/              Planning documents
```

## Getting started

```bash
# 1. Install pnpm (once, if missing)
npm install -g pnpm@9.15.0

# 2. Install workspace deps
pnpm install

# 3. Configure env (copy examples and fill in)
cp apps/backend/.env.example apps/backend/.env
cp apps/frontend/.env.example apps/frontend/.env.local

# 4. Generate Prisma client + run first migration (needs a Postgres URL)
pnpm db:generate
pnpm db:migrate

# 5. Create the first Owner account (one-time; refuses if an Owner exists)
pnpm seed:owner

# 6. Run everything
pnpm dev
```

- Frontend: http://localhost:3000
- Backend health: http://localhost:4000/api/v1/health

## Scripts (root)

| Command | Description |
|---|---|
| `pnpm dev` | Run frontend + backend in watch mode (Turbo) |
| `pnpm build` | Build all packages/apps |
| `pnpm lint` | Lint all workspaces |
| `pnpm typecheck` | Type-check all workspaces |
| `pnpm test` | Run unit tests (Vitest) |
| `pnpm format` | Prettier write |

## Roadmap

Phase 0 (this scaffold) → Core CRUD → Content Builder → Sharing & Analytics →
Public Polish → Contact & Settings → Hardening & Launch. See the implementation plan
and `docs/portfolio-cms-prd.md` §24.
