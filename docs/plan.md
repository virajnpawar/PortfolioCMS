# Portfolio CMS — Implementation Plan

> Living roadmap. Source of truth for scope/sequencing. Derived from `portfolio-cms-prd.md`
> (esp. §24), `Technology_Stack.md`, and `design.md`.
> **Status: Phase 0 complete (2026-07-07). Next: Phase 1 — Core CRUD.**

## Context

Portfolio CMS is a self-hosted full-stack app pairing a fast, SEO-first public portfolio
with a purpose-built, block-based admin CMS for a single creative professional. This plan
turns the planning docs into an executable, modular, phase-gated delivery path and records
the load-bearing decisions and risks.

> **⚠ Persistence pivot (2026-07, post-Phase-1):** The DB layer moved from **PostgreSQL 16 → MongoDB (Atlas)**
> and media storage from **Cloudflare R2 → Cloudinary**. Prisma is retained (provider flipped to `mongodb`).
> This reverses decision #2's Postgres/R2 choices; the rest of the plan stands. See "MongoDB + Cloudinary
> migration" below and risks R12/R13. Postgres-specific roadmap items (GIN/FTS search, SQL aggregation
> widgets, pgvector AI) need rethinking in later phases.

**Confirmed decisions (supersede any doc conflicts):**

1. **Auth = Better Auth** (self-hosted, tables in our own MongoDB via the Prisma adapter) — supersedes
   PRD §13's self-managed JWT. Share-link tokens remain a custom, non-Better-Auth mechanism.
2. **Platform = Vercel (frontend) + Railway (Express API) + MongoDB Atlas (database) + Cloudinary (media)**
   — pivoted from the PRD §25 default (Railway Postgres + Cloudflare R2).
3. **Repo = pnpm workspaces + Turborepo monorepo** with `packages/shared-types` from day one — PRD §23.
4. **Roles = Single-Owner MVP.** Roles table + `authorize(role)` middleware + Owner-only
   enforcement exist and are tested; invite flow + Editor-management UI are **deferred**.

**Intended outcome:** a production-ready MVP per PRD §29 — Project CRUD, 13-block Content
Builder, media pipeline, public site (Home/List/Detail/Contact), Share Links, first-party
analytics, SEO — deployed end-to-end, secure by default.

---

## Architectural decisions & deviations from the docs

| Area | Decision | Rationale |
|---|---|---|
| **Auth** | Better Auth mounted in the Express API; sessions in MongoDB via its Prisma adapter (provider `mongodb`). | Avoids owning security-critical refresh-rotation code. Requires the API to expose Better Auth's handler and the Next.js admin app to use its client. See Risk R1. |
| **Database** | **MongoDB Atlas** via Prisma (provider `mongodb`). Domain models use ObjectId ids; Better Auth models keep string ids. M:N (Project↔Category/Tag) via bidirectional reference arrays (no join tables). Schema applied with `prisma db push` (no `migrate` on Mongo). | Pivoted from Postgres. Atlas replica set satisfies Prisma's transaction requirement. See Risks R12. |
| **Auth schema** | Better Auth owns `user`/`session`/`account`/`verification` tables. Our `admins` concept becomes the Better Auth user + a `role` field; PRD's `refresh_tokens` table is dropped (Better Auth manages sessions). | Prevents two competing session systems. |
| **Owner bootstrap** | One-time `seed:owner` script (reads env vars, refuses if an Owner already exists) creates the first Owner via Better Auth's server API. No public `/register`. | PRD A2 §13.2 — closes account-takeover surface. |
| **Pagination** | Offset pagination (`?page=&limit=12`) for all public + admin lists. | PRD §12.1 + numbered-page UI (§17.2). Overrides Tech Stack's "cursor-based" suggestion. |
| **`technologies` filtering** | `String[]` with a plain multikey index (Mongo indexes array fields natively — the Postgres GIN index is dropped); filter via array-contains (`has`). | Resolves the §11.5-vs-§17.4 contradiction without a join table. |
| **Live preview** | Dedicated authenticated preview route `/admin/projects/[id]/preview` that renders blocks with the *same* `BlockRenderer` used publicly, fed from draft data via the admin API (not the ISR public route). | The ISR public route only serves `published`; preview must read drafts. See Risk R4. |
| **ISR revalidation** | Backend emits an on-demand revalidate call to a Next.js route handler (`/api/revalidate`) guarded by a shared secret, on publish/unpublish/slug-change. | Decoupled frontend needs a trigger; PRD §9.2. |
| **Embedded site preview** | Attempt iframe of `project_url`; on frame-block, fall back to a stored OG/screenshot image. **No live screenshot service in MVP.** | Avoids an unspecified screenshot dependency (Risk R5). |
| **Media uploads** | **Cloudinary** via server-side `upload_stream` (`resource_type:"auto"`, images + video); API validates MIME/size (multer memory storage) and persists a `Media` record (`public_id→storageKey`, `secure_url→url`, derived thumbnail). Cloudinary handles transformations/variants (Sharp no longer needed). Never touches app local disk. | Pivoted from R2. Foundation scope = featured-image upload; block gallery/video editor stays Phase 2. See Risk R13. |

---

## Structure (PRD §23, adopted as-is)

```
portfolio-cms/
├── apps/
│   ├── frontend/        # Next.js 15 App Router: (public) + (admin) route groups
│   └── backend/         # Express 5 API, modular monolith
├── packages/
│   ├── shared-types/    # TS types + Zod schemas shared by both apps
│   └── config/          # eslint / tsconfig / prettier presets
├── docs/                # planning documents + this plan
├── .github/workflows/   # CI: lint, typecheck, test, bundle-budget
├── turbo.json · pnpm-workspace.yaml · package.json
```

Backend modules (each owns routes → controller → service → Prisma access): `auth`, `admins`,
`projects`, `content-blocks`, `media`, `categories-tags`, `share-links`, `analytics`,
`contacts`, `settings` (PRD §10.3).

---

## Phased plan

Each phase ends deployable and demo-able.

### Phase 0 — Foundations ✅ COMPLETE (2026-07-07)
Monorepo + CI + auth skeleton + deployable hello-world on both apps.
- pnpm workspace, `turbo.json`, `packages/config` presets, `packages/shared-types` Zod contract.
- `apps/frontend`: Next.js 15 + Tailwind wired to `design.md` tokens + `next/font` (Averia + Inter); Better Auth client, TanStack Query + next-themes providers; hello-world Home / login / admin pages.
- `apps/backend`: Express 5 + core middleware (helmet, cors, rate-limit w/ Redis fallback, requestId, zod validate, centralized error handler); Better Auth (Prisma adapter, `role`, `disableSignUp`); `authenticate` + `authorize(role)`; `seed:owner`; health + auth modules.
- Prisma schema (Better Auth models + `role`); CI workflow (lint/typecheck/test/build).
- **Verified:** typecheck 3/3, test 5/5, lint clean, build 2/2; API boots — `/health` 200, `/auth/me` 401, 404s in standard error shape.
- **Deferred to deploy time:** live Vercel/Railway/R2 provisioning + the cross-origin auth spike (R1/R2).

### Phase 1 — Core CRUD (projects without rich content)
Admin login, Project metadata CRUD, taxonomy, public List + basic Detail (no block editor).
- `shared-types`: extend `Project`/`Category`/`Tag` (already stubbed) with create/update inputs.
- Backend `projects`, `categories-tags`: metadata CRUD (§15.1), slug auto-gen + uniqueness, status transitions (§15.3), duplicate. Public reads enforce `status='published'` + `!is_private`.
- Prisma: `projects`, `categories`, `tags`, `project_categories`, `project_tags`, `media` (stub), indexes incl. GIN on `technologies`.
- Admin UI: login redirect guard + admin shell, project list (tabs/filter/sort/search §14.3), metadata editor (collapsible groups §27.7).
- Public UI: `ProjectCard`/`Grid`/`Filters`, ISR List page (12/page), basic ISR Detail shell.

### Phase 2 — Content Builder (the core differentiator)
All 13 block types authored, reordered, autosaved; media pipeline; public rendering.
- `content-blocks`: block CRUD + `reorder`, duplicate; `content_blocks` table `(project_id, position)`; per-type `data` validated by the discriminated-union Zod schema in `shared-types`.
- `media`: signed-URL upload → R2, Sharp re-encode/variants/thumbnails, **SVG sanitization**, size caps (client + server).
- Content Builder UI: dnd-kit reorder, `/`-command + `+` picker, Tiptap (paragraph/quote), Shiki code, autosave (~2s), client undo/redo, keyboard shortcuts, Media Picker modal.
- **Custom HTML + Embed:** sanitize on write **and** read (DOMPurify/jsdom); Embeds provider-allowlisted with fixed sandbox (§21.2 / Risk R10).
- Public `BlockRenderer` shared with the admin preview route; on-demand ISR revalidate on publish.

### Phase 3 — Sharing & Analytics
- `share-links`: create (expiry N hours/days/months/never), `crypto.randomBytes(32)` base62 token, store only `SHA-256(token)`, disable/regenerate/delete, per-link views. `/shared/:token`: constant-time hash lookup, expiry/disabled checks, **generic 404 on any failure**, `noindex,nofollow`, never cached/sitemapped.
- `analytics`: `track` + `event` — unauthenticated, **rate-limited + bot-filtered + session/IP-hash dedup** (Risk R3); denormalized `view_count` updated transactionally; Redis-cached aggregations.
- Admin dashboards (Recharts): site-wide trend + ranked tables, per-project, per-share-link; stat cards + storage-usage widget (settings-driven quota, Risk R6).

### Phase 4 — Public Polish (Home, SEO, performance)
- Home sections (§17.1) driven by `settings`; Featured grid.
- `settings` module + admin Settings screens.
- SEO: metadata fallback chains (§19.1), JSON-LD (Person/CreativeWork/BreadcrumbList), auto `sitemap.xml`, `robots.txt` (disallow `/admin`+`/shared`), per-project `is_indexed`.
- Dark mode (CSS-var palette), Framer Motion (respect `prefers-reduced-motion`); CWV pass (LCP<2.5s/INP<200ms/CLS<0.1) + wire the real bundle-budget CI gate.

### Phase 5 — Contact & remaining surface
- `contacts`: `POST /contact` (honeypot, rate-limit 5/hr/IP, validation), insert + Resend notification + optional autoresponder; admin inbox (read/unread/delete §18.4). Resume download → `download` event.

### Phase 6 — Hardening & launch
- Security review vs §21 (CSP/HSTS, CORS lockdown, dep scan, sanitizer coverage, RBAC audit, least-privilege DB role for runtime vs migrations).
- Load/perf testing; automated daily Postgres backups with a **tested restore**; audit-log fields populated (UI deferred). Launch.

---

## Risk assessment

| # | Risk | Severity | Mitigation |
|---|---|---|---|
| **R1** | Better Auth ↔ standalone Express + separate Next.js admin integration friction (cookie domain/SameSite across Vercel↔Railway, handler mounting, client wiring). | High | Spike before Phase 1 hardening; pin cookie domain + SameSite/CORS credentials; verify role plugin covers RBAC. Fallback: PRD §13 self-managed JWT (contract-compatible). |
| **R2** | Cross-origin session + CSRF between Vercel frontend and Railway API. | High | `credentials: 'include'` + strict CORS allowlist + custom state-change header + `SameSite` cookies. Validate at deploy. |
| **R3** | View-count inflation from bots on unauthenticated `analytics/track`. | Med | Rate-limit + UA/bot filtering + session-hash dedup; treat counts as approximate. |
| **R4** | Live-preview divergence from public render. | Med | Single shared `BlockRenderer`; preview reads draft via admin API; snapshot parity tests. |
| **R5** | Embedded website preview blocked by target `X-Frame-Options`. | Low | MVP falls back to OG image; screenshot service deferred. |
| **R6** | Storage-quota widget references a quota not in the schema. | Low | Store quota in `settings`; compute usage from `SUM(media.size_bytes)`. |
| **R7** | Undo/redo × per-block autosave × reorder races. | Med | Client command stack reconciled on next autosave; server owns `position`; optimistic updates with rollback. |
| **R8** | Analytics table growth (`project_views`). | Med (later) | MVP: indexes + pagination. Post-MVP: monthly partitioning + rollups. |
| **R9** | Monorepo/Turborepo setup overhead. | Low (resolved) | Handled in Phase 0. |
| **R10** | Raw-HTML/SVG XSS via Custom HTML, Embed, SVG upload. | High | Sanitize on write **and** read, provider-allowlisted embeds w/ fixed sandbox, SVG stripping, strict CSP. Non-negotiable in Phase 2. |
| **R11** | Doc drift (pagination, auth) causing contract mismatch. | Med | `packages/shared-types` Zod schemas are the single contract; both apps import them. |
| **R12** | MongoDB reference-array M:N: deleting a Project/Category/Tag can leave stale ids in the counterpart's array (no onDelete cascade). | Med | Use the Prisma **relation API** (`connect`/`set`/`set:[]`) for all M:N writes — it keeps both reverse arrays in sync. `remove()` disconnects all relations before delete so taxonomy `projectCount` stays correct. Verify at db:push/e2e gate. |
| **R13** | Cloudinary upload auth / transformation-injection; unbounded uploads. | Med | Upload route behind `authenticate`; server-side MIME + size validation against `MEDIA_LIMITS`; derive thumbnail transformations server-side (never from client input); creds server-only (never exposed to the browser). |

---

## Verification strategy

- **Per phase, deployable:** each phase ends with a live Vercel + Railway deploy exercising its happy path.
- **Contract tests:** Zod schemas in `shared-types` unit-tested (Vitest); API integration tests per module.
- **Security checks (Phase 2 & 6):** XSS payload tests against Custom HTML/Embed/SVG; verify `/shared/:token` returns generic 404 for expired/disabled/invalid and never leaks existence; confirm `noindex` + sitemap exclusion.
- **E2E (Playwright):** publish-a-project, share-link (create → open → expire → 404), contact-form (submit → inbox + honeypot/ratelimit).
- **Performance (Phase 4):** Lighthouse/CWV in CI on public routes vs §20; JS bundle-budget gate keeps admin-only libs (dnd-kit, Tiptap, Shiki) out of the public bundle.

## Local dev quickstart

```bash
npm install -g pnpm@9.15.0        # corepack enable fails on this machine (EPERM)
pnpm install
pnpm --filter @portfolio/backend db:generate
cp apps/backend/.env.example apps/backend/.env          # set DATABASE_URL + BETTER_AUTH_SECRET
cp apps/frontend/.env.example apps/frontend/.env.local
pnpm db:migrate && pnpm seed:owner
pnpm dev            # frontend :3000 · backend :4000
```
