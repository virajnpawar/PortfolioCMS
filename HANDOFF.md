# HANDOFF — Portfolio CMS

> Written for a fresh Claude Code session with zero prior context. Read this top to
> bottom before touching anything. The single most important fact (updated
> 2026-07-07, verification+planning session): **Phase 1 (Core CRUD) is now fully
> COMPILE-GREEN and verified** — `typecheck 3/3, lint 3/3, test 9/9, build 2/2` all
> pass against PostgreSQL/Prisma. What remained (live DB migration + e2e) is now
> SUPERSEDED by a new direction: **the user has decided to migrate the entire DB
> layer PostgreSQL → MongoDB (Atlas) and adopt Cloudinary for media.** A full,
> approved-in-approach plan for that pivot exists at
> `C:\Users\VirajNP\.claude\plans\robust-singing-owl.md` but has **NOT been executed
> yet** — execution is paused awaiting the user's go-ahead on Step 0 (a checkpoint
> commit). **Do not run the old Postgres `db:migrate` path; the DB target is now
> MongoDB.** See "Current Working Context", "Next Immediate Steps", and "Session
> Update (2026-07-07 verification+planning)" below.

---

# Project Overview

- **Project name:** Portfolio CMS
- **Purpose:** A self-hosted, full-stack web app pairing a fast, SEO-first public
  portfolio site with a purpose-built, block-based CMS for a single creative
  professional. Publishing a project is a content operation (admin panel), not a code
  deploy. Includes secure shareable links for unpublished work and first-party analytics.
- **High-level architecture:** Modular monolith, decoupled frontend/backend, deployed as
  two services sharing one PostgreSQL database.
  - **Frontend** (`apps/frontend`): Next.js 15 App Router. Route groups `(public)` (SSG/ISR,
    SEO-critical) and `(admin)` (client-rendered dashboard behind auth).
  - **Backend** (`apps/backend`): Express 5 REST API, layered per module
    (routes → controller → service → Prisma). Auth via **Better Auth** (self-hosted,
    tables in our own Postgres).
  - **Shared** (`packages/shared-types`): TypeScript types + Zod schemas that are the
    single frontend/backend contract.
- **Tech stack:** pnpm workspaces + Turborepo · Next.js 15 / React 19 / Tailwind 3.4 /
  shadcn-ready · Express 5 / TypeScript / Prisma 6 / PostgreSQL 16 · Better Auth ·
  Cloudflare R2 (media, Phase 2) · Redis/Upstash (rate-limit, optional in dev) ·
  Resend (email, later) · TanStack Query · Zod · Vitest.
  > ⚠️ **Being migrated (2026-07-07):** Prisma stays, but the datasource moves **PostgreSQL 16 →
  > MongoDB (Atlas)**, and media storage moves **Cloudflare R2 → Cloudinary**. The overview above
  > (and "one PostgreSQL database", "tables in our own Postgres") describes the current on-disk
  > state; the target stack is Prisma-on-MongoDB + Cloudinary. See the top banner + Session Update.
- **Current branch:** `main` (this project lives inside a larger parent git repo at
  `E:\WEB D\Viraj`; the `Portfolio/` subtree is currently all untracked).
- **Current environment:** Windows 11, Git Bash available. **Node v21.6.1** (project
  targets Node 22 LTS via `.nvmrc`; v21 works). **pnpm 9.15.0** installed via
  `npm i -g pnpm` (corepack fails with EPERM on this machine — see Problems). No local
  Postgres/Redis running.
- **Important commands (run from repo root `E:\WEB D\Viraj\Portfolio`):**
  ```bash
  pnpm install                                   # install workspace deps
  pnpm --filter @portfolio/backend db:generate   # regenerate Prisma client (DO THIS FIRST for Phase 1)
  pnpm typecheck                                  # tsc --noEmit across all workspaces
  pnpm lint                                       # eslint across all workspaces
  pnpm test                                       # vitest across all workspaces
  pnpm build                                      # backend tsc + frontend next build
  pnpm dev                                        # run both apps (frontend :3000, backend :4000)
  pnpm --filter @portfolio/backend db:migrate     # prisma migrate dev (Postgres) — ⚠️ being REPLACED
  pnpm seed:owner                                 # one-time Owner bootstrap (needs DB + env)
  ```
  `pnpm build`/CI need dummy env: `DATABASE_URL`, `BETTER_AUTH_SECRET`, `NEXT_PUBLIC_API_URL`.
  ⚠️ **2026-07-07:** the DB is migrating to **MongoDB Atlas**. On Mongo there is no `prisma migrate`
  — the `db:migrate`/`db:deploy` scripts will be replaced by **`db:push`** (`prisma db push`). Once
  the migration lands, `DATABASE_URL` is a `mongodb+srv://…` string and Cloudinary creds
  (`CLOUDINARY_CLOUD_NAME`/`API_KEY`/`API_SECRET`) are added to env.

---

# Original Goal

- **What we were trying to accomplish (this session):** Execute **Phase 1 — Core CRUD**
  from `docs/plan.md`: project metadata CRUD, taxonomy (categories/tags), the admin
  project-management UI, and the public Project List + basic Detail pages. No content
  blocks yet (that is Phase 2).
- **Expected final outcome:** An admin can log in, create/edit/duplicate/delete projects
  (metadata only), set status (draft/published/hidden/archived), toggle featured/private,
  and assign categories/tags. The public site lists published projects with
  filter/search/sort/pagination and shows a basic project detail page. All of it
  type-safe end-to-end via `shared-types`.
- **Definition of done for Phase 1:**
  1. `pnpm typecheck && pnpm lint && pnpm test && pnpm build` all green.
  2. Backend exposes the §12.3/§12.6 endpoints (projects public+admin, categories, tags).
  3. Admin project list + create + edit metadata forms functional.
  4. Public list (12/page, filters as query params) + detail shell functional.
  5. Public reads enforce `status='published' AND isPrivate=false`.
  6. (Deferred to a live DB) migration applied + manual e2e of the publish flow.

**✅ UPDATE (2026-07-07): Phase 1 definition-of-done steps 1–5 are now met at compile
level.** Step 1 (`typecheck && lint && test && build` all green) is DONE. Steps 2–5 exist
in code and compile cleanly; they remain unverified at *runtime* only because no DB has been
run. Step 6 (migration + e2e) is **superseded** — it will now target MongoDB, not Postgres
(see Session Update). All originally-anticipated fix-ups were resolved (see Known Bugs).

---

# Current Progress

- **Completed:**
  - **Phase 0 (Foundations) — DONE & VERIFIED.** Monorepo, CI, design-token Tailwind
    config, Express API with full middleware stack, Better Auth wired, Prisma auth
    models, `seed:owner`, Next.js app shell. Verified green: typecheck 3/3, test 5/5,
    lint clean, build 2/2, live API boot (`/health` 200, `/auth/me` 401, 404 shape).
  - **Phase 1 code — WRITTEN (all files below exist on disk):**
    - `shared-types`: project update/status/list-query schemas + taxonomy schemas.
    - Prisma schema: `ProjectStatus` enum + `Project`, `Category`, `Tag`,
      `ProjectCategory`, `ProjectTag`, `Media` models + `User` relations.
    - Backend `projects` module (mapper/service/controller/routes) + `slugify` util + test.
    - Backend `categories-tags` module (service/controller/routes).
    - Routers wired into `app.ts`.
    - Frontend: view types, client API, hooks, admin shell+sidebar+guard, project list,
      create form, edit form (collapsible groups), public card/grid/filters, public
      List + Detail pages.
  - **Phase 1 verification — DONE (2026-07-07).** Regenerated the Prisma client, then drove
    the compile-green loop to completion: **typecheck 3/3, lint 3/3, test 9/9, build 2/2** —
    all green against PostgreSQL. Fixed the two anticipated issues (colorPalette Json-null →
    `Prisma.DbNull`; unused eslint-disable → `for(;;)` loop) and the SEO-hydration bug.
  - **MongoDB + Cloudinary migration — PLANNED (2026-07-07), not executed.** The user
    redirected the project: migrate Postgres→MongoDB (Atlas) and adopt Cloudinary for media.
    Approach locked via 4 clarifying questions; full plan written to
    `~/.claude/plans/robust-singing-owl.md`. Awaiting go-ahead on Step 0 (checkpoint commit).
- **In progress / paused:** **Executing the MongoDB + Cloudinary migration.** Paused at the
  very start (Step 0) pending user confirmation to make the checkpoint commit. No migration
  code has been written yet.
- **Still to do:**
  1. **(Blocked on user OK)** Step 0 — commit the green Postgres Phase 1 as a checkpoint.
  2. Execute Part A (Postgres→MongoDB: schema, auth adapter, services, package/env) — see plan.
  3. Execute Part B (Cloudinary: `cloudinary.ts` + `modules/media/` + featured-image upload UI).
  4. Compile-green loop again (regenerate client, typecheck/lint/test/build).
  5. **(Needs user creds)** `prisma validate` + `db push` against Atlas; `seed:owner`; manual e2e.
  6. Execute Part C (update `docs/plan.md`, `docs/Technology_Stack.md`, memory).
- **Completion estimate:** Phase 0 = 100%. Phase 1 = **~90%** (compile-green + SEO fix done;
  live runtime/e2e deferred and now folded into the MongoDB migration). MongoDB+Cloudinary
  migration = **~10%** (planned only). Overall MVP (Phases 0–6) ≈ **27%** (the pivot resets
  some Phase-1 "done" runtime work onto the new stack).

---

# Current Working Context

> **SUPERSEDED (kept for history):** The prior focus below — "verify the Phase 1 scaffold
> compiles" — is COMPLETE. It is preserved to explain how the compile-green baseline was
> reached. The live focus is the MongoDB + Cloudinary migration (see "Current task" further down).

- **(Done) Prior task:** Verify the Phase 1 scaffold compiles and passes the pipeline. ✅
- **(Done) Prior reasoning:** Phase 1 source matched the `shared-types` + Prisma contract but the
  generated Prisma client was stale (Phase 0 auth models only). Regenerated it, then iterated
  typecheck→fix→lint→test→build to green. The plan gates each phase on a green
  `typecheck/lint/test/build` pipeline; compile verification is cheap and catches contract drift.

- **Current task (end of this session):** Kick off the **PostgreSQL → MongoDB (Atlas) + Cloudinary**
  migration. **Paused at Step 0** (a git checkpoint commit of the green Postgres Phase 1) awaiting
  the user's explicit go-ahead — a checkpoint commit is a git write, and the migration reverses two
  previously-locked decisions, so the entry point was confirmed rather than assumed.
- **Current focus:** No code written yet. The immediate next mechanical action is the checkpoint
  commit, then editing `apps/backend/prisma/schema.prisma` (provider + IDs + M:N remodel) followed
  by a `prisma validate`/`db push` "verify-early gate" against Atlas before rewriting services.
- **Current reasoning:** Keep Prisma (switch provider to `mongodb`) to minimize churn and retain
  type-safety + the layered architecture. The schema is the linchpin: the ID strategy (hybrid —
  ObjectId for domain models, string `_id` for Better Auth models) and the many-to-many remodel
  (drop `ProjectCategory`/`ProjectTag` join models → `categoryIds[]`/`tagIds[]` reference arrays)
  are the highest-risk details, so they are validated empirically against a real Atlas cluster
  *before* the dependent service rewrite. Cloudinary cleanly fills the never-built R2 media slot.
- **Why this approach:** Least-disruptive path that satisfies the user's explicit request; keeps
  `shared-types` provider-neutral (the frontend/backend contract is unchanged, DTO shapes identical,
  so the frontend is largely unaffected — all IDs are already opaque strings). Full rationale and
  the four locked decisions are in `~/.claude/plans/robust-singing-owl.md`.

---

# Files Modified (Phase 1 AUTHORING session — historical)

> All paths relative to `E:\WEB D\Viraj\Portfolio`. This table documents the session that
> *wrote* Phase 1. The most recent (verification+planning) session's changes are in a separate
> table below ("Files Changed — verification + planning session").

| File | Purpose | Change summary | Status |
|---|---|---|---|
| `packages/shared-types/src/project.ts` | Project contract | Added `import { paginationQuerySchema }`; added `updateProjectInputSchema`, `updateStatusInputSchema`, `projectSortSchema`, `listProjectsQuerySchema`, `adminListProjectsQuerySchema` + types | Complete |
| `packages/shared-types/src/index.ts` | Barrel export | Added `export * from "./taxonomy.js"` | Complete |
| `apps/backend/prisma/schema.prisma` | DB schema | Added `ProjectStatus` enum + `Project`, `Category`, `Tag`, `ProjectCategory`, `ProjectTag`, `Media` models; added `projects`/`media` relations to `User` | Complete (client NOT regenerated) |
| `apps/backend/src/app.ts` | Express assembly | Imported + mounted `publicProjectsRouter`, `adminProjectsRouter`, public/admin categories & tags routers under `/api/v1/...` | Complete |
| `apps/frontend/app/(admin)/admin/page.tsx` | Admin dashboard | Simplified to a Phase-1 placeholder (auth/shell now in layout) | Complete |

# New Files Created (Phase 1 AUTHORING session — historical)

**shared-types**
- `packages/shared-types/src/taxonomy.ts` — Category/Tag view + create/update Zod schemas.

**backend**
- `apps/backend/src/utils/slugify.ts` — slug derivation (PRD §15.2).
- `apps/backend/src/utils/slugify.test.ts` — unit tests for slugify.
- `apps/backend/src/modules/projects/projects.mapper.ts` — Prisma include + `toProjectDTO` flattener (keeps BigInt out of responses via selective `select`).
- `apps/backend/src/modules/projects/projects.service.ts` — CRUD/list/status/duplicate/related + slug uniqueness + public `published && !private` guard.
- `apps/backend/src/modules/projects/projects.controller.ts` — thin controllers.
- `apps/backend/src/modules/projects/projects.routes.ts` — `publicProjectsRouter` + `adminProjectsRouter` (auth-gated).
- `apps/backend/src/modules/categories-tags/taxonomy.service.ts` — category/tag CRUD + counts.
- `apps/backend/src/modules/categories-tags/taxonomy.controller.ts`
- `apps/backend/src/modules/categories-tags/taxonomy.routes.ts` — public list + admin manage routers.

**frontend**
- `apps/frontend/lib/view-types.ts` — API response view shapes (`ProjectView`, `CategoryView`, `TagView`, `MediaRef`, `TaxonomyRef`).
- `apps/frontend/lib/projects-api.ts` — client API (`projectsApi`, `taxonomyApi`) over `apiFetch`.
- `apps/frontend/lib/public-api.ts` — server-side, build-safe public fetch helpers (try/catch → fallback).
- `apps/frontend/hooks/use-projects.ts` — TanStack Query hooks (list/detail/create/update/status/duplicate/delete/categories/tags).
- `apps/frontend/components/admin/admin-sidebar.tsx` — admin nav sidebar.
- `apps/frontend/components/projects/project-card.tsx` — public project card (plain `<img>`; next/image deferred).
- `apps/frontend/components/projects/project-grid.tsx` — responsive grid + empty state.
- `apps/frontend/components/projects/project-filters.tsx` — filter/search/sort bar writing URL query params.
- `apps/frontend/app/(admin)/admin/layout.tsx` — admin shell + auth guard (redirect to `/login`).
- `apps/frontend/app/(admin)/admin/projects/page.tsx` — admin project list (tabs/search/sort/actions).
- `apps/frontend/app/(admin)/admin/projects/new/page.tsx` — create metadata form.
- `apps/frontend/app/(admin)/admin/projects/[id]/edit/page.tsx` — edit metadata form (collapsible groups + status).
- `apps/frontend/app/(public)/projects/page.tsx` — public List page (filters + grid + pagination).
- `apps/frontend/app/(public)/projects/[slug]/page.tsx` — public Detail shell + related.

> **Phase 0 files** (already on disk, verified) are not re-listed here — see `README.md`
> and `docs/plan.md`. Key Phase 0 files you'll interact with: `apps/backend/src/app.ts`,
> `src/lib/auth.ts`, `src/middleware/*`, `apps/frontend/tailwind.config.ts`,
> `apps/frontend/lib/{api,auth-client,query-client}.ts`.

---

# Files Changed (verification + planning session — MOST RECENT, 2026-07-07)

> These are the ONLY source changes made in the most recent session. The MongoDB/Cloudinary
> migration was **planned but not executed**, so no migration files were touched yet.

| File | What changed | Why | Status |
|---|---|---|---|
| `apps/backend/src/modules/projects/projects.service.ts` | (1) `update()`: pulled `colorPalette` out of `...rest` and set it via `Prisma.DbNull` when null; (2) `uniqueSlug()`: replaced `while(true)` + `// eslint-disable no-constant-condition` with `for(;;)` | (1) Prisma types `Json?` update as `NullableJsonNullValueInput \| InputJsonValue` — a literal `null` isn't assignable (the one real typecheck error post-regen); `DbNull` matches `duplicate()`'s SQL-NULL semantics. (2) The disable directive was flagged as "unused" by `reportUnusedDisableDirectives` (the documented trap) | Complete & green |
| `apps/frontend/lib/view-types.ts` | Added `seoTitle`, `seoDescription`, `isIndexed`, `inSitemap` to `ProjectView` | Backend already returns these scalars (mapper uses `include`, not `select`), but the type omitted them so the edit form couldn't hydrate them | Complete & green |
| `apps/frontend/app/(admin)/admin/projects/[id]/edit/page.tsx` | Edit form now initializes SEO fields from the loaded project (`project.seoTitle ?? ""`, `project.isIndexed`, etc.) instead of hardcoded `""`/`true` | Fixes the known SEO-hydration bug (saving worked; pre-population didn't) | Complete & green |
| `~/.claude/.../memory/portfolio-cms-status.md` | Updated status block: Phase 1 compile-verified; noted remaining DB/e2e | Persist progress across sessions | Complete |

**Also created (not source):** `~/.claude/plans/robust-singing-owl.md` — the full, approved-in-approach
migration plan (Postgres→MongoDB + Cloudinary). This is the execution blueprint for the next session.

> **Note on the backend DTO:** the prior handoff suggested adding SEO fields to the backend
> `projectInclude`/`toProjectDTO` — this proved UNNECESSARY. `projectInclude` uses `include` (relations
> only), so all Project scalar columns already flow through `toProjectDTO`. Only the frontend type
> needed the fields.

---

# Database Changes

> **⚠️ SUPERSEDED DIRECTION (2026-07-07):** the database is being migrated **PostgreSQL →
> MongoDB (Atlas)**. The Postgres schema described below is the *current on-disk state* (still
> accurate as written) but is about to be reshaped by the migration. Planned schema changes
> (NOT yet applied): datasource `provider = "mongodb"`; **hybrid IDs** (`Project`/`Category`/
> `Tag`/`Media` → `@id @default(auto()) @map("_id") @db.ObjectId`; Better Auth models →
> `String @id @map("_id")`); **drop the GIN index** and `@db.Date`; `Media.sizeBytes` BigInt→Int;
> **remove the `ProjectCategory`/`ProjectTag` join models** and replace with M:N reference arrays
> (`categoryIds[]`/`tagIds[]` + reverse `projectIds[]`). Migrations use **`prisma db push`** (Mongo
> has no `prisma migrate`). Full detail in `~/.claude/plans/robust-singing-owl.md`.

**Current on-disk Postgres schema (pre-migration):**

- **Schema changes (`apps/backend/prisma/schema.prisma`):** Added enum `ProjectStatus`
  (`draft|published|hidden|archived`) and models `Project`, `Category`, `Tag`,
  `ProjectCategory` (join), `ProjectTag` (join), `Media` (stub). Added `projects` and
  `media` relations to the existing Better Auth `User` model. Column/table names map to
  PRD §11 plural snake_case via `@@map`. Notable: `Project.technologies String[]` with a
  **GIN index** (`@@index([technologies], type: Gin)`); denormalized `viewCount`/`likeCount`;
  `featuredImageId`/`ogImageId` FKs to `Media` (named relations `FeaturedImage`/`OgImage`).
- **Migrations:** **NONE created yet.** No local Postgres. You must run
  `pnpm --filter @portfolio/backend db:migrate` against a real database to create the
  first domain migration. (Better Auth auth-model tables also need this migration if the DB
  is fresh.)
- **Seed changes:** None new. Existing `apps/backend/scripts/seed-owner.ts` (Phase 0)
  bootstraps the Owner.
- **Env additions/modifications:** None new this session. Phase 0 env vars still apply
  (`apps/backend/.env.example`): `DATABASE_URL`, `BETTER_AUTH_SECRET`, `BACKEND_URL`,
  `FRONTEND_URL`, `OWNER_*`, optional `REDIS_URL`/`R2_*`/`RESEND_*`/`REVALIDATE_SECRET`.
  Frontend: `NEXT_PUBLIC_API_URL`.

---

# API Changes (Phase 1 endpoints — under `/api/v1`)

> These endpoints were added in the Phase 1 authoring session and are unchanged by the most recent
> session. **Planned (not yet built)** for the Cloudinary integration: `POST /api/v1/admin/media`
> (multipart image/video upload, auth-gated) and `DELETE /api/v1/admin/media/:id`.

**Public (no auth):**
- `GET /projects` — list published, non-private projects. Query (validated by
  `listProjectsQuerySchema`): `page`, `limit` (default 12), `sort`
  (`newest|oldest|featured|most_viewed|alphabetical`), `search`, `category` (slug),
  `tag` (slug), `technology`. Returns `PaginatedResponse<ProjectView>` (`{ data, meta }`).
- `GET /projects/:slug` — single published, non-private project. 404 otherwise. `{ data }`.
- `GET /projects/:slug/related` — related by shared category/tags. `{ data: [] }`.
- `GET /categories` — categories with `projectCount`. `{ data }`.
- `GET /tags` — tags with `projectCount`. `{ data }`.

**Admin (session-gated via `authenticate` at router level):**
- `GET /admin/projects` — all statuses; adds `status` filter. `PaginatedResponse`.
- `POST /admin/projects` — create (metadata only; status defaults `draft`). 201 `{ data }`.
- `GET /admin/projects/:id` — full project for editing. `{ data }`.
- `PATCH /admin/projects/:id` — update metadata/settings (validated `updateProjectInputSchema`).
- `DELETE /admin/projects/:id` — hard delete. 204.
- `POST /admin/projects/:id/duplicate` — clone as new draft. 201 `{ data }`.
- `PATCH /admin/projects/:id/status` — transition status (stamps `publishDate` on first publish).
- `GET/POST/PATCH/DELETE /admin/categories(/:id)` — manage categories.
- `GET/POST/PATCH/DELETE /admin/tags(/:id)` — manage tags.

**Request/response conventions:** JSON; standard error shape
`{ error: { code, message, field?, details? } }`; offset pagination
`{ data, meta: { page, limit, total, totalPages } }`. **Breaking changes:** none (all additive).

---

# Components and Features

- **Components created (frontend):** `AdminSidebar`, admin `AdminLayout` (guard+shell),
  `ProjectCard`, `ProjectGrid`, `ProjectFilters`; pages: admin projects list, new, edit;
  public projects list, detail. Reusable form sub-components live inline in the edit page
  (`Group`, `Text`, `TextArea`, `Check`, `ChipPicker`, `StatusSelect`) and new page
  (`Field`).
- **Components modified:** `app/(admin)/admin/page.tsx` simplified (auth now in layout).
- **Features completed (code-level, unverified at runtime):** project metadata CRUD, slug
  auto-gen + uniqueness, status lifecycle, featured/private flags, duplicate, taxonomy CRUD,
  admin list with filter/search/sort + row actions, admin create/edit forms, public
  list with filters/pagination, public detail shell with related.
- **Features partially implemented / stubbed:** Content blocks (Phase 2 — detail page shows
  a placeholder), media upload (Media model is a stub; `featuredImage` always null now),
  SEO fields in the edit form (`seoTitle`/`seoDescription`/`isIndexed`/`inSitemap` are wired
  to the API but the edit form initializes SEO title/desc to empty rather than from the
  loaded project — see Known Bugs), analytics/dashboard widgets (Phase 3).

---

# Decisions Made

1. **Controlled-state forms instead of React Hook Form (for now).**
   - Reasoning: avoid adding a dependency mid-session while the shell classifier was flaky;
     keep Phase 1 installable/buildable with the existing dep set.
   - Alternatives: React Hook Form + Zod resolver (what the plan/PRD §9.3 specifies).
   - Tradeoff: less validation ergonomics; RHF should be layered in later. Contract
     validation still happens server-side via Zod, so correctness is preserved.
2. **Prisma column names left camelCase (only table names `@@map`'d to snake_case).**
   - Reasoning: less boilerplate; the ORM is the source of truth (Tech Stack doc), PRD SQL
     is illustrative. Better Auth models already use camelCase columns.
   - Tradeoff: raw SQL referencing snake_case columns from PRD §11.6 would need adjusting.
3. **`toProjectDTO` mapper + selective `select` on media.**
   - Reasoning: `Media.sizeBytes` is `BigInt`, which `JSON.stringify`/`res.json` cannot
     serialize. Featured-image includes use `select` that omits `sizeBytes` to avoid crashes.
   - Alternative: a global BigInt JSON serializer. Chose the narrower, explicit approach.
4. **Public list page is dynamic (reads `searchParams`), not pure ISR.**
   - Reasoning: filter/search via query params makes the route dynamic in Next 15.
   - Tradeoff: less edge-cacheable than pure ISR; acceptable for Phase 1. Detail pages use
     on-demand ISR (`generateStaticParams` returns `[]`, `revalidate: 60`).
5. **Build-safe public fetch (`safeGet` try/catch → fallback).**
   - Reasoning: `next build` runs with no backend; a throwing server-component fetch fails
     the build. Fallbacks (empty page / null) keep the build green and render empty states.
6. **`no-console` enabled in the Node ESLint preset (Phase 0 decision, still relevant).**
   - Server logging requires an explicit `// eslint-disable-next-line no-console`. Do NOT
     add bare/foreign eslint-disable directives — `reportUnusedDisableDirectives` flags
     unused ones as warnings (this bit us twice; see Dead Ends).

### New decisions (2026-07-07 verification+planning session)

7. **`colorPalette` null on update stored as `Prisma.DbNull` (SQL NULL), not `JsonNull`.**
   - Reasoning: `colorPalette` is a nullable `Json?` column; clearing it means "no palette
     exists" → SQL NULL. Also matches the existing `duplicate()` handling. A literal `null`
     is not assignable to Prisma's `Json?` update input.
   - Note for the migration: MongoDB also supports `Prisma.DbNull` for nullable Json, so this
     stays valid post-migration.
8. **Prefer `for(;;)` over `while(true)` for the slug-uniqueness loops.**
   - Reasoning: avoids needing a `no-constant-condition` eslint-disable that the preset flags
     as unused. `taxonomy.service.ts` already used `for(;;)`; `projects.service.ts` now matches.
9. **SEO fields fixed on the FRONTEND type only; backend DTO left unchanged.**
   - Reasoning: the mapper's `projectInclude` uses `include` (relations), so Project scalars
     (`seoTitle`/`seoDescription`/`isIndexed`/`inSitemap`) already flow through the DTO. Only
     `ProjectView` needed them. Supersedes the prior handoff's suggested backend DTO edit.

### Migration decisions (2026-07-07 — locked with the user, plan written, NOT executed)

10. **DB layer: keep Prisma, switch provider to `mongodb`** (vs. Mongoose / native driver).
    - Reasoning: least churn; retains generated types + the layered architecture. Better Auth
      keeps `prismaAdapter` with `provider: "mongodb"`. Alternatives (Mongoose full rewrite,
      native driver) rejected as higher-risk / more boilerplate.
11. **Hybrid ID strategy on Mongo:** domain models (`Project`/`Category`/`Tag`/`Media`) use
    native ObjectId; Better Auth models (`User`/`Session`/`Account`/`Verification`) use
    Better-Auth-generated string `_id`. FK types match the referenced id (e.g. `createdById`
    stays plain `String`; `featuredImageId`/`categoryIds` are `@db.ObjectId`).
    - Reasoning: ObjectId M:N reference arrays are the documented Mongo pattern; string ids keep
      Better Auth's own id generation happy. Fallback = all-string ids if `db push` rejects it.
12. **M:N via reference arrays, not join collections** (Mongo has no composite `@@id` join tables).
13. **Media storage: Cloudinary**, scope = **foundation + featured-image upload** (defer block
    gallery/video to Phase 2). Replaces the never-built Cloudflare R2 slot.
14. **Commit the green Postgres Phase 1 as a checkpoint FIRST** (dedicated `git init` at
    `Portfolio/`), so the migration is an isolated, revertible second commit.
15. **MongoDB Atlas** as the runtime host (replica set satisfies Prisma's transaction requirement).
16. **Verify-early gate:** run `prisma validate` + `db push` against Atlas immediately after the
    schema edit, *before* rewriting services, to settle the ID/M:N attributes empirically.

---

# Problems Encountered

1. **corepack cannot enable pnpm (EPERM).** (Phase 0, still relevant.)
   - Root cause: `corepack enable` writes shims into `C:\Program Files\nodejs` (needs admin).
   - Attempts: (a) `corepack enable pnpm` → EPERM. (b) `corepack prepare` → EPERM.
   - Result/current status: RESOLVED by `npm install -g pnpm@9.15.0` (npm's global prefix
     `C:\Users\VirajNP\AppData\Roaming\npm` is user-writable). `corepack pnpm@<v> <cmd>` also
     works on-demand as a fallback.
2. **`prisma generate` EPERM renaming `query_engine-windows.dll.node` (BLOCKING Phase 1 verify).**
   - Root cause: a running/stray `node.exe` (from an earlier API boot test or a watch
     process) holds a lock on the Prisma query-engine DLL, so Prisma can't rename its temp
     file over it.
   - Attempts: (a) `pnpm --filter @portfolio/backend db:generate` → EPERM. (b) Was about to
     run `taskkill //F //IM node.exe` then retry generate — this was interrupted/rejected.
   - Result/current status: **RESOLVED (2026-07-07).** 5 stray `node.exe` processes held the
     lock. Killed them via PowerShell `Get-Process node | Stop-Process -Force` (note: a Git-Bash
     `taskkill /F /IM node.exe` FAILED because MSYS path-conversion mangled `/F` → `F:/`; use
     PowerShell `Stop-Process` or `taskkill //F //IM node.exe` with double slashes). Then
     `db:generate` succeeded in ~440ms. The client is now current with the full Phase 1 models.
3. **Bash tool intermittently unavailable ("classifier temporarily unavailable").**
   - Root cause: transient safety-classifier outage for the Bash tool.
   - Attempts: retried; also proceeded with file writes (which don't need the classifier).
   - Status: intermittent; retry later. File writes always work.
4. **Editing the slugify diacritic regex round-trips to literal combining marks.**
   - Root cause: the Edit tool normalized my `̀-ͯ` intent back to literal combining
     characters. The regex is functionally correct (valid combining-mark range) but visually
     fragile in source.
   - Status: LEFT AS-IS (works). If you touch it, keep the NFKD normalize + combining-mark strip.

### New this session (2026-07-07)

5. **`colorPalette` typecheck error after Prisma regen (the one real error).**
   - Symptom: `TS2322` in `projects.service.ts` `update()` — `Type 'string[] | null | undefined'
     is not assignable to 'NullableJsonNullValueInput | InputJsonValue | undefined'` (the `null`
     is the problem).
   - Root cause: Prisma types nullable `Json?` updates so a literal `null` is invalid.
   - Fix: destructure `colorPalette` out of `...rest` and set `data.colorPalette = colorPalette
     ?? Prisma.DbNull`. **Worked** — typecheck green.
6. **Unused eslint-disable warning (the documented "trap", hit a 3rd time).**
   - Symptom: `lint` warned "Unused eslint-disable directive (no problems were reported from
     'no-constant-condition')" on `projects.service.ts:21`.
   - Root cause: the preset doesn't enable `no-constant-condition`, so the directive on
     `while(true)` was unused; `reportUnusedDisableDirectives` flags it.
   - Fix: replaced `while(true)` + directive with `for(;;)`. **Worked** — lint green.
7. **Safety classifier repeatedly "temporarily unavailable" for Bash/PowerShell/WebFetch.**
   - Symptom: `claude-opus-4-8[1m] is temporarily unavailable, so auto mode cannot determine the
     safety of <tool>` — blocked EVERY shell/network call for an extended stretch (both at the
     start of the verification loop and again during migration research).
   - Root cause: transient safety-classifier outage (same as prior-session Problem #3, worse here).
   - Workaround: read-only file tools (Read/Grep/Glob/Edit/Write) kept working, so productive
     time was spent reviewing code and making shell-independent edits (the SEO fix). Retried the
     shell periodically; it eventually recovered. **The user unblocked one step by running the
     kill+regen via the `! ...` prompt prefix** (though that path mangled `taskkill /F` — see #2).
     Nothing to "fix"; retry later, and prefer PowerShell `Stop-Process` over Git-Bash `taskkill`.

---

# Dead Ends (do NOT repeat)

- **Do not add bare or foreign `eslint-disable` directives.** `reportUnusedDisableDirectives`
  is on; a directive for a rule that isn't enabled (e.g. `@next/next/no-img-element`, which
  our ESLint preset does not load) becomes an "unused directive" **warning**. This happened
  twice with `<img>` tags — both were removed. Our ESLint uses the shared flat preset in
  `packages/config/eslint/*`, NOT `eslint-config-next`.
- **Do not point backend `main`/`start` at `dist/server.js`.** With `rootDir: "."`, `tsc`
  emits to `dist/src/server.js`. This was already fixed in `apps/backend/package.json`
  (Phase 0) — keep it as `dist/src/server.js`.
- **Do not rely on ioredis default import under NodeNext.** Use `import { Redis } from "ioredis"`
  (named). The default import resolves to a namespace and breaks (`not constructable`).
- **Do not set `declaration: true` for the app tsconfigs.** It triggers TS2742 portability
  errors (e.g. Better Auth `useSession`). App presets (`packages/config/tsconfig/{next,node}.json`)
  set `declaration: false` intentionally.
- **Do not `corepack enable`** on this machine — EPERM. Use the globally-installed pnpm.

### New dead ends (2026-07-07)

- **Do not use Git-Bash `taskkill /F /IM node.exe`** — MSYS path-conversion rewrites `/F` to
  `F:/`, producing `ERROR: Invalid argument/option - 'F:/'` and killing nothing. Use PowerShell
  `Get-Process node | Stop-Process -Force`, or `taskkill //F //IM node.exe` (double slashes).
- **Do not set `data.colorPalette = null` on a Prisma update** — the nullable `Json?` input type
  rejects a literal `null`. Use `Prisma.DbNull` (SQL NULL). Same applies on MongoDB.
- **Do not (re)add the backend SEO DTO fields for the edit-form hydration bug** — they're already
  returned because `projectInclude` uses `include`. The fix was frontend-type-only. Adding them to
  the mapper is redundant work.
- **(For the migration) Do not run `prisma migrate dev/deploy` against MongoDB** — unsupported;
  Mongo uses `prisma db push`. The `db:migrate`/`db:deploy` scripts must be replaced with `db:push`.
- **(For the migration) Do not keep the `ProjectCategory`/`ProjectTag` join models on Mongo** —
  composite `@@id` join tables aren't supported; use reference arrays. Rewriting services to still
  do nested join `create`/`deleteMany` will fail.

---

# Known Bugs / Limitations / TODOs

- **✅ RESOLVED — Prisma client regenerated.** Was the BLOCKER; client is now current; all four
  workspaces typecheck.
- **✅ RESOLVED — anticipated typecheck fix-ups.** Only ONE materialized: the `colorPalette`
  Json-null error (fixed with `Prisma.DbNull`). The others were non-issues: `Prisma.*` types
  resolved fine post-regen; the `noUncheckedIndexedAccess` `as string` casts were all correct;
  the `validate` middleware `Object.defineProperty` reassignment compiled/behaved fine; and
  `useSearchParams` in `ProjectFilters` emitted **no** build warning (`/projects` stayed dynamic).
- **✅ RESOLVED — edit-form SEO hydration.** `ProjectView` now includes the four SEO fields and the
  edit form initializes from the loaded project. (Backend needed no change — see Decisions #9.)
- **Media is a stub (still true, but about to change).** `featuredImage` is currently always null →
  cards render a gradient placeholder. **This is exactly what the Cloudinary integration replaces**
  (foundation + featured-image upload). Block-level gallery/video remains Phase 2.
- **No migration / no e2e — now redirected to MongoDB.** Runtime CRUD is still unverified
  end-to-end. This will be done against **MongoDB Atlas**, not Postgres (needs a `DATABASE_URL`
  + Cloudinary creds from the user).
- **(Migration risk, to handle) Mongo M:N reference-array cleanup on delete.** Deleting a
  project/category/tag can leave stale ids in the counterpart's reference array (no DB cascade on
  Mongo). Plan handles it with explicit `updateMany` pulls; verify `projectCount` after deletes.
- **`use(params)`/`use(searchParams)`** assume React 19 + Next 15 (correct here).
- **Duplicate does not copy content blocks** (blocks don't exist until Phase 2 — noted in code).

---

# Current State (what works / what doesn't)

- **Works now (verified, 2026-07-07):** Everything from Phase 0 **plus all of Phase 1 at compile
  level.** The monorepo installs; all four workspaces **typecheck (3/3) and lint (3/3)**; **tests
  pass (9/9)**; **both apps build (2/2)** with dummy env. Phase 0 runtime (API boot, `/health` 200,
  `/auth/me` 401, 404 shape, Better Auth middleware) was verified in an earlier session and is
  unchanged.
- **Written & COMPILE-verified, but not RUNTIME-verified (Phase 1):** All project/taxonomy backend
  endpoints, admin UI, and public pages compile cleanly and are internally consistent with the
  contract. They have **not** been exercised against a live database.
- **Does not work yet:** DB-backed runtime (no DB has been run — and the target is now **MongoDB
  Atlas**), media upload/rendering (Cloudinary integration not built yet), content blocks,
  analytics, share links, contact, home page (all later phases).
- **Planned but not started:** the entire MongoDB + Cloudinary migration (plan written, paused at
  Step 0 awaiting user go-ahead).

---

# Testing

- **Tests written:** `packages/shared-types/src/project.test.ts` (3, Phase 0),
  `apps/backend/src/app.test.ts` (1, Phase 0), `apps/frontend/lib/utils.test.ts` (1, Phase 0),
  and **new this session** `apps/backend/src/utils/slugify.test.ts` (4 cases: hyphenation,
  separator collapse/trim, diacritics, symbols-only).
- **Tests passing (2026-07-07): 9/9 across 4 workspaces.** Backend 5/5 (`slugify.test.ts` 4 +
  `app.test.ts` 1), shared-types 3/3 (`project.test.ts`), frontend 1/1 (`utils.test.ts`). The
  slugify test (new last session) now runs and passes.
- **Full pipeline run this session:** `pnpm typecheck` → 3/3 green; `pnpm lint` → 3/3 green (after
  the `for(;;)` fix); `pnpm test` → 9/9 green; `pnpm build` (dummy env) → 2/2 green. Turbo emitted
  benign "no output files for task …#test" warnings (cache-output config, harmless).
- **Tests failing:** None.
- **Manual/runtime verification performed this session:** None (no DB run). Only compile-level.
- **Remaining to verify (now against MongoDB):** integration tests for the projects/taxonomy
  endpoints against a test Mongo DB; a Playwright publish-flow; and a manual e2e (login → create →
  upload featured image to Cloudinary → publish → public visibility, incl. draft/hidden/private
  exclusion). Also verify `projectCount` correctness after deletes (M:N reverse-ref cleanup).

---

# Git Status

- **Branch:** `main` (parent repo at `E:\WEB D\Viraj`). The entire `Portfolio/` subtree is
  **STILL untracked** — no checkpoint commit was made this session (paused at Step 0 awaiting
  user go-ahead). `git status` from the parent shows `Portfolio/` and many sibling projects as
  untracked.
- **Modified files (uncommitted, this session):** `apps/backend/src/modules/projects/projects.service.ts`,
  `apps/frontend/lib/view-types.ts`, `apps/frontend/app/(admin)/admin/projects/[id]/edit/page.tsx`,
  and `HANDOFF.md` (this file). All other Phase 1 files are the prior session's uncommitted work.
- **Deleted files:** none.
- **New files:** none in-repo this session (the migration plan lives outside the repo at
  `~/.claude/plans/robust-singing-owl.md`).
- **Untracked files:** the whole monorepo (`apps/`, `packages/`, `docs/`, config, this file).
  `node_modules/`, `.next/`, `dist/`, `.turbo/`, `*.tsbuildinfo`, `.env*` are gitignored.
- **DECIDED (with user): Step 0 is to `git init` a dedicated repo at `Portfolio/` and commit the
  green Postgres Phase 1 as a checkpoint BEFORE the migration.** Suggested checkpoint commit:
  ```
  feat(phase-1): project CRUD + taxonomy API and admin/public UI (Postgres, compile-green)

  - shared-types: project update/status/list schemas + taxonomy schemas
  - prisma: Project/Category/Tag/join/Media models + GIN index on technologies
  - backend: projects & categories-tags modules (service/controller/routes) + slugify
  - frontend: admin shell + project list/create/edit; public list + detail
  - verify: typecheck/lint/test/build all green; colorPalette+SEO+lint fixes

  Co-Authored-By: Claude Opus 4.8 (1M context) <noreply@anthropic.com>
  ```
- **Then** the MongoDB + Cloudinary migration lands as a SECOND, isolated commit (e.g.
  `refactor(db): migrate Postgres→MongoDB (Atlas) + Cloudinary media`).

---

# Next Immediate Steps (priority order)

> The compile-green loop and SEO fix are DONE. The project is now executing the **MongoDB +
> Cloudinary migration** per `~/.claude/plans/robust-singing-owl.md`. Steps below are that plan's
> execution order. **Confirm Step 1 with the user before running it (git write).**

1. **Step 0 — checkpoint commit (AWAITING USER OK).** `git init` a dedicated repo at `Portfolio/`
   and commit the green Postgres Phase 1 (see Git Status for the message).
2. **Part A — schema first (the linchpin).** Edit `apps/backend/prisma/schema.prisma`: provider
   `mongodb`; hybrid IDs; drop GIN + `@db.Date`; `Media.sizeBytes` Int; remove
   `ProjectCategory`/`ProjectTag` → `categoryIds[]`/`tagIds[]` reference arrays. Then flip
   `prismaAdapter` provider in `src/lib/auth.ts`.
3. **Verify-early gate.** `prisma generate` → `prisma validate` → `pnpm --filter @portfolio/backend
   db:push` against a scratch Atlas DB (needs `DATABASE_URL`). If IDs/M:N are rejected, fall back to
   all-string ids. **Do this BEFORE rewriting services.**
4. **Part A — services.** Rewrite `projects.service.ts` (create/update/duplicate/getRelated/
   buildWhere/remove) and `projects.mapper.ts` for reference arrays; keep DTO output identical.
   Confirm `taxonomy.service.ts` `_count` still works.
5. **Part A — tooling.** `package.json`: `db:migrate`/`db:deploy` → `db:push`; add `cloudinary`/
   `multer`/`@types/multer`, remove `@aws-sdk/*`. Update `env.ts` + `.env.example` (Atlas URL,
   Cloudinary creds, drop `R2_*`).
6. **Part B — Cloudinary.** New `src/lib/cloudinary.ts` (replace `storage.ts`) + `src/modules/media/`
   (upload/delete, images+video), mount at `/api/v1/admin/media`. Wire featured-image upload into
   the admin edit form (`projects-api.ts` + `use-projects.ts` + edit page).
7. **Compile-green loop again.** `db:generate` → `typecheck && lint && test && build` to green.
8. **Runtime e2e (needs Atlas `DATABASE_URL` + Cloudinary creds).** `db:push` → `seed:owner` →
   `pnpm dev` → login → create → upload featured image → publish → verify public list/detail +
   draft/private exclusion + `projectCount` after a delete.
9. **Part C — docs/memory.** Update `docs/plan.md`, `docs/Technology_Stack.md`, memory status
   (Postgres→MongoDB, R2→Cloudinary, new risks R12/R13). Commit the migration as its own commit.

---

# Recommended Plan (next session)

> Source of truth for this plan: `~/.claude/plans/robust-singing-owl.md`. Read it first.

1. **Checkpoint, then migrate schema-first.** Get user OK → checkpoint commit → edit
   `schema.prisma` → **verify-early gate** (`prisma validate` + `db push` on Atlas) to lock the
   ID/M:N attributes empirically before any service rewrite. This de-risks the single hardest part.
2. **Rewrite the service/mapper layer** for reference arrays (keep DTO output identical so the
   frontend and `shared-types` contract are untouched). Flip the Better Auth adapter provider.
3. **Build the Cloudinary media module** + featured-image upload UI (foundation scope; defer block
   gallery/video to Phase 2). Rendering already uses `<img src={secure_url}>`, so no `next/image`
   change is needed.
4. **Compile-green loop**, then **runtime e2e against Atlas** (needs user creds). Verify the publish
   flow, public visibility rules, Cloudinary upload/render, and `projectCount` after deletes.
5. **Update docs + memory** to reflect the pivot (add risks R12 M:N cleanup, R13 Cloudinary upload
   auth). Commit the migration as its own commit. **Then resume Phase 2 (Content Builder).**

**Credentials the user must supply before steps 4+ can run:** an Atlas `DATABASE_URL`
(`mongodb+srv://…`) and Cloudinary `cloud_name` / `api_key` / `api_secret`.

---

# Important Context (conventions, patterns, gotchas)

- **Monorepo:** pnpm workspaces + Turborepo. Run scripts from root via `pnpm <script>`
  (Turbo fans out) or target a workspace with `pnpm --filter @portfolio/<name> <script>`.
  Workspace names: `@portfolio/frontend`, `@portfolio/backend`, `@portfolio/shared-types`,
  `@portfolio/config`.
- **The contract lives in `packages/shared-types`.** Both apps import it. If you change a
  request/response shape, change it there first (Zod schema + type), then both sides.
  `shared-types` is consumed as **TS source** (no build step): backend imports type-only
  (erased at runtime), frontend transpiles it via `transpilePackages` in `next.config.mjs`.
- **Module resolution:** backend uses **NodeNext** → relative imports need explicit `.js`
  extensions (e.g. `import { prisma } from "../lib/prisma.js"`). shared-types uses Bundler
  resolution but also uses `.js` extensions for cross-consumer safety. Follow the existing pattern.
- **Express 5 specifics:** async route handlers auto-forward rejected promises to the error
  handler (no try/catch needed in controllers). Wildcard string paths broke path-to-regexp;
  the Better Auth mount uses a **RegExp** path (`app.all(/^\/api\/auth\/.*/, ...)`) mounted
  **before** `express.json()`. `req.query` is a getter — the `validate` middleware reassigns
  parsed values via `Object.defineProperty`.
- **Auth:** Better Auth is the single source of truth; sessions in Postgres via Prisma adapter.
  `authenticate` reads the session; `authorize("owner")` gates Owner-only routes. No public
  sign-up (`disableSignUp: true`); the first Owner is created by `seed:owner`. Role lives on
  `User.role` (`"owner"|"editor"`). **Cross-origin cookie config is the top production risk
  (R1/R2):** in prod, cookies must be `SameSite=None; Secure` (already conditionally set in
  `src/lib/auth.ts`); localhost dev uses `Lax`.
- **Design system:** tokens from `docs/design.md` are in `apps/frontend/tailwind.config.ts`
  (brand/accent colors fixed; surface/text via CSS vars that flip in `.dark`, defined in
  `app/globals.css`). Fonts: Averia Serif Libre = display/headings (`font-display`), Inter =
  all UI (`font-sans`). Use token utilities: spacing `p-md/gap-lg`, radius `rounded-md/lg/full`,
  type `text-heading-1/body-md/eyebrow`, colors `text-foreground/bg-primary/text-ink-muted`.
- **Data fetching:** admin = TanStack Query hooks (`hooks/use-projects.ts`) over `apiFetch`
  (`credentials: "include"`). Public = server components using build-safe `safeGet` in
  `lib/public-api.ts`. Keep BigInt out of JSON responses (use selective `select`).
- **Pagination is offset-based** (`?page=&limit=12`), NOT cursor (overrides the Tech Stack doc).
- **Locked project decisions:** Better Auth (not raw JWT) · pnpm+Turbo monorepo · single-Owner MVP
  (Editor role schema-ready, UI deferred). ⚠️ **UPDATED 2026-07-07:** the DB is being migrated
  **Postgres → MongoDB (Atlas)** and media storage is **Cloudinary** (was Cloudflare R2). Hosting
  is still Vercel (frontend) + Railway (API), but the API's DB is now Mongo Atlas. See
  `~/.claude/plans/robust-singing-owl.md` and the migration decisions (#10–16).
- **Read `docs/plan.md`** — it's the living roadmap (phases, risks R1–R11, verification strategy).
- **Memory files** (persist across sessions) exist at
  `C:\Users\VirajNP\.claude\projects\E--WEB-D-Viraj\memory\` (`portfolio-cms-status.md`,
  `toolchain-setup.md`). Update the status one after Phase 1 goes green.

---

# Session Update (2026-07-07 — verification + planning session)

> This is the MOST RECENT session. The "Session Summary" below it is the PRIOR (Phase 1 authoring)
> session, preserved for history.

**What was accomplished:**
- **Drove Phase 1 to compile-green.** Confirmed the environment (Windows/PowerShell, Node v21.6.1,
  pnpm 9.15.0), killed 5 stray `node.exe` processes to release the Prisma DLL lock, regenerated the
  Prisma client, and iterated the pipeline to **typecheck 3/3, lint 3/3, test 9/9, build 2/2 —
  all green**.
- **Fixed 3 issues:** `colorPalette` Json-null typecheck error (`Prisma.DbNull`); unused
  eslint-disable warning (`while(true)`→`for(;;)`); and the SEO-hydration bug (added 4 fields to
  `ProjectView` + hydrated the edit form). Updated the memory status file.
- **Planned the MongoDB + Cloudinary migration** the user then requested. Ran 2 parallel Explore
  agents to map every DB/auth/media touchpoint, locked the approach via 4 clarifying questions, and
  wrote a complete execution plan to `~/.claude/plans/robust-singing-owl.md`. **No migration code was
  written** — paused at Step 0 pending the user's go-ahead on the checkpoint commit.

**Important discoveries:**
- Only ONE of the prior handoff's "anticipated typecheck fix-ups" was real (`colorPalette`); the
  rest were non-issues (see Known Bugs).
- The backend already returns the SEO scalars (mapper uses `include`), so the SEO fix was
  frontend-type-only — the prior handoff's suggested backend DTO edit was unnecessary.
- **The frontend is remarkably migration-friendly:** all IDs are opaque `string`s (public URLs use
  slug, only admin uses id), so MongoDB ObjectId strings need no frontend changes. `shared-types` is
  provider-neutral. Rendering uses plain `<img>`, so Cloudinary `secure_url` works with no
  `next/image`/`remotePatterns` config.
- **The Postgres→Mongo structural blocker** is the M:N join models (`ProjectCategory`/`ProjectTag`):
  Mongo has no composite `@@id` join tables, so they become reference arrays — this is the main
  service-layer rewrite.
- `docs/plan.md` and `docs/Technology_Stack.md` hard-specify Postgres/R2 and lean on Postgres-only
  features (GIN, pgvector, SQL FTS/aggregation); these will need rethinking in later phases.

**No changes this session to:** dependencies, env vars, API surface, or build config — those are all
*planned* (in the migration plan) but NOT yet applied. The only source edits were the 3 fixes listed
above.

**Remaining blockers:**
- **User go-ahead** needed to run Step 0 (checkpoint commit) and begin the migration.
- **User credentials** needed for the runtime steps: an Atlas `DATABASE_URL` and Cloudinary
  `cloud_name`/`api_key`/`api_secret`. All code can be written and made compile-green without them.
- **Intermittent safety-classifier outages** blocked shell/network tools for stretches this session
  (Problem #7) — retry if it recurs; read-only file tools stay available.

**Recommendations for the next session:**
1. Read `~/.claude/plans/robust-singing-owl.md` — it is the execution blueprint.
2. Confirm the checkpoint commit with the user, then migrate **schema-first** and run the
   **verify-early `db push` gate on Atlas** before rewriting services. This is the cheapest way to
   de-risk the ID/M:N attribute choices.
3. Keep the DTO output shape identical through the service rewrite so the frontend contract is
   untouched.
4. Handle Mongo M:N reference-array cleanup on delete (explicit `updateMany` pulls) or `projectCount`
   will drift.

---

# Session Summary

This session continued a greenfield build of **Portfolio CMS**, a self-hosted portfolio
website plus block-based CMS. The previous session had completed and fully verified **Phase 0
(Foundations)** — a pnpm + Turborepo monorepo with a Next.js 15 frontend, an Express 5 backend,
Better Auth wired to Postgres via Prisma, a design-token Tailwind config, CI, and a booting
"hello world" API — and had authored the living implementation plan at `docs/plan.md`. The
user then asked to **execute Phase 1 (Core CRUD)**.

Phase 1's scope: project metadata CRUD, taxonomy (categories/tags), the admin
project-management UI, and public Project List + basic Detail pages — with no content blocks
yet (Phase 2). I worked outward from the data contract. First I extended
`packages/shared-types` with update/status/list-query schemas for projects and a new
`taxonomy.ts` for categories/tags, keeping Zod schemas as the single frontend/backend contract.
Then I expanded the Prisma schema with a `ProjectStatus` enum and `Project`, `Category`, `Tag`,
two join models, and a `Media` stub, wiring relations into the existing Better Auth `User`
model and adding a GIN index on the denormalized `technologies` array.

On the backend I built two feature modules following the established layered pattern
(routes → controller → service → Prisma). The `projects` module implements create, list
(with a public `published && !private` guard vs. an admin all-status view), get-by-slug,
get-by-id, update (with join-row reset semantics), status transitions (stamping `publishDate`
on first publish), delete, duplicate, and related-projects — plus a `slugify` utility with
uniqueness handling and a `toProjectDTO` mapper that deliberately keeps `BigInt` media sizes
out of JSON responses. The `categories-tags` module mirrors this for taxonomy with project
counts. All routers were mounted in `app.ts` under `/api/v1`, with admin routers gated by the
`authenticate` middleware.

On the frontend I built the full admin and public surface: an admin shell layout with a
sidebar and an auth guard that redirects to `/login`; an admin project list with status tabs,
search, sort, and per-row publish/hide/duplicate/delete actions; a create form and a fuller
edit form organized into collapsible groups (Basics, Technical, SEO, Visibility) with a status
selector and category/tag chip pickers. For the public site I added `ProjectCard`,
`ProjectGrid`, and a `ProjectFilters` bar that writes filter state to URL query params, plus a
List page (12/page pagination) and a Detail shell with a tech-stack sidebar and related
projects. Data access is split cleanly: admin uses TanStack Query hooks over an `apiFetch`
client sending credentials; public pages use server-side, build-safe `safeGet` helpers that
fall back to empty results so `next build` never hard-fails without a backend.

Several deliberate decisions shaped the work. I used controlled-state forms instead of React
Hook Form to avoid adding a dependency mid-session while the shell tool was intermittently
unavailable (RHF can be layered in later; server-side Zod validation preserves correctness). I
kept Prisma column names camelCase (mapping only table names to snake_case) to reduce
boilerplate. I chose a per-response `select` to exclude `BigInt` `sizeBytes` rather than a
global BigInt serializer. And I made the public list dynamic (it reads `searchParams`) while
detail pages use on-demand ISR.

The session was **interrupted during the verification step**, which is the single most
important thing for the next session to know. All Phase 1 code is written, but it has **not
been compiled**: the generated Prisma client is still stale (Phase 0 auth models only) because
`prisma generate` failed with a Windows `EPERM` error — a stray `node.exe` process holds a lock
on the query-engine DLL. The immediate next action is to release that lock (close stray shells
or `taskkill //F //IM node.exe`), run `pnpm --filter @portfolio/backend db:generate`, and then
iterate `typecheck → lint → test → build` to green. A few small fixes should be expected
(Prisma type references resolve only post-regen; watch the `noUncheckedIndexedAccess` casts and
the ESLint unused-directive trap that bit us twice this session).

Beyond compile-verification, two things remain before Phase 1 is truly done: a known minor bug
where the edit form doesn't hydrate SEO fields from the server (saving works; pre-population
doesn't, because `ProjectView` omits those fields — the fix is to add them to the backend DTO
and the frontend type), and the DB-dependent work (create/apply a migration against a real
Postgres, seed the Owner, and manually exercise the publish flow, where cross-origin
auth-cookie behavior is the top runtime risk). Environment notes carried forward: pnpm was
installed via `npm i -g pnpm@9.15.0` because corepack fails with EPERM on this machine, and
Node is v21 (project targets 22).

Overall: Phase 0 is 100% and green; Phase 1 is roughly 80% (code-complete, verification +
migration + e2e remain); the MVP as a whole is roughly a quarter done. The codebase is
internally consistent and follows clear, documented conventions (contract-first in
`shared-types`, layered backend modules, NodeNext `.js` import extensions, design tokens in
Tailwind, offset pagination, Better Auth). The next session should be able to pick up at the
verification loop and proceed to a live database run without needing to ask questions —
everything required is captured here and in `docs/plan.md`.
