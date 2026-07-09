# Recommended Technology Stack

| Field | Value |
|---|---|
| **Document Type** | Technology Stack Recommendation |
| **Project** | Portfolio CMS — Portfolio Website & Content Platform |
| **Version** | 1.0 |
| **Date** | July 6, 2026 |
| **Related Document** | `portfolio-cms-prd.md` (§25 summary — this document is the full rationale) |

---

## Executive Summary

The recommended stack is a **TypeScript-everywhere, Next.js + Node.js + MongoDB (Atlas)** architecture deployed on free-tier-friendly managed platforms (Vercel, Railway, Cloudinary).

Why this is the best choice for a portfolio site that may grow into a full platform:

- **One language, end to end.** TypeScript across frontend, backend, ORM, and validation means one skill to learn, one type system guarding every boundary, and shared code (types, validation schemas) between client and server. This is the single biggest beginner-friendliness and maintainability win available today.
- **SEO and performance are structural, not bolted on.** Next.js statically renders the public portfolio (SSG/ISR), so pages ship as fast, crawlable HTML — critical for a portfolio whose entire job is being found and loading instantly.
- **Zero-cost to start, no rewrite to scale.** Every layer has a genuinely free tier (Vercel, Neon/Railway, R2, Resend, Upstash, Sentry, Plausible/Umami) and every layer scales to enterprise level (Next.js, Postgres, Redis, S3-compatible storage power some of the largest products on the web).
- **API-first by design.** A standalone REST API (Node + Express) means the same backend can later serve a mobile app, third-party integrations, or be split into microservices — without touching the data layer.
- **AI-ready.** *Post-pivot note:* the `pgvector`-in-Postgres path is superseded by the MongoDB move; AI/semantic-search work would now use Atlas Vector Search (a later-phase add-on) rather than an in-database vector column. The Node ecosystem (Vercel AI SDK, official OpenAI/Anthropic SDKs) still applies.
- **Every technology chosen is open source (or has an open-source core), actively maintained, extensively documented, and among the most-adopted in its category** — which means abundant tutorials, Stack Overflow answers, and long-term hiring/community viability.

---

# Frontend

## Next.js 15+ (App Router) with React 19 and TypeScript

**Why it is chosen**

A portfolio lives or dies on **SEO and first-load speed**. Next.js renders public pages to static HTML at build time (SSG) with Incremental Static Regeneration (ISR) to refresh content without redeploys — visitors and search engines get instant, fully-formed pages. At the same time, the App Router supports rich client-side interactivity for the admin dashboard, so **one framework serves both faces of the product** (public site + admin panel), halving what you need to learn and maintain.

**Advantages**

- Hybrid rendering per route: SSG/ISR for public pages, dynamic rendering for admin
- Built-in image optimization (`next/image`), font optimization, metadata/SEO API, sitemap generation
- File-based routing — pages are folders, no router configuration to learn
- React Server Components reduce JavaScript shipped to visitors
- First-class TypeScript support, best-in-class documentation and learning resources
- The largest React meta-framework community; backed by Vercel with a rapid, stable release cadence
- Native PWA support via manifest + service worker

**Alternatives**

| Alternative | Trade-off |
|---|---|
| Astro | Superb for pure static sites, weaker for an app-like admin dashboard |
| Remix / React Router 7 | Excellent, but smaller ecosystem and fewer free-hosting optimizations |
| SvelteKit / Nuxt | Great frameworks, but smaller talent pool and ecosystem than React |
| Plain React (Vite SPA) | No SSR/SSG → poor SEO for a portfolio; would need a second solution |

**Future scalability**

Next.js scales from a static one-pager to enterprise apps (Netflix, TikTok, OpenAI use it). ISR + edge caching handles traffic spikes without infrastructure work. React knowledge transfers directly to React Native for the future mobile app.

## TypeScript 5+

**Why it is chosen**

Type safety across the entire codebase catches bugs at compile time, makes refactoring safe, and turns the editor into a teacher (autocomplete + inline errors are the fastest way for a beginner to learn an API surface).

**Advantages** — shared types between frontend/backend/database; safest refactoring story; industry default for professional JavaScript in 2026.

**Alternatives** — plain JavaScript (faster to start, dramatically harder to maintain as the platform grows).

**Future scalability** — types are the contract that makes later microservice extraction, mobile clients, and team growth manageable.

---

# Backend

## Node.js 22 LTS + Express.js 5 + TypeScript

**Why it is chosen**

A **standalone REST API** (rather than burying all logic in Next.js server actions) keeps the architecture API-first: the same endpoints will serve the web app today and a mobile app tomorrow. Express is the most-documented, most-taught Node framework in existence — the lowest possible onboarding risk — while still being fully production-grade behind a reverse proxy.

**Advantages**

- Same language as the frontend — shared validation schemas (Zod) and types
- Enormous middleware ecosystem (auth, rate limiting, security headers, uploads)
- Every tutorial, book, and AI assistant knows Express deeply
- Trivial to containerize (Docker) for portability between hosts
- Non-blocking I/O suits an API that is mostly database + storage calls

**Alternatives**

| Alternative | Trade-off |
|---|---|
| Fastify | ~2× throughput, schema-first design; slightly smaller ecosystem. The best upgrade path if raw performance ever matters — route handlers port over easily |
| NestJS | Enterprise structure (DI, modules) but a steep learning curve that contradicts the beginner-friendly requirement |
| Hono | Modern, edge-ready, very fast; younger ecosystem — a strong future candidate for extracted microservices |
| Next.js API routes only | Simplest start, but couples the API to the web deployment and complicates mobile/microservices later |

**Future scalability**

Stateless JWT auth means the API scales horizontally behind a load balancer with zero code change. Feature-modular code organization (see Folder Structure) makes later extraction of, e.g., a media service or analytics service into its own deployment a file-move, not a rewrite.

---

# Database

> **Pivot (2026-07):** the database is now **MongoDB (Atlas)**, not PostgreSQL. Prisma's provider is
> `mongodb`. Domain models use ObjectId ids; M:N is modeled with bidirectional reference arrays.
> Postgres-specific items below (GIN/FTS search, `pgvector` AI, SQL aggregation widgets) are **superseded
> by the pivot** and need rethinking in later phases. See `plan.md` Risks R12/R13.

## MongoDB Atlas (M0 free tier)

**Why this database**

Prisma's `mongodb` provider keeps the layered, type-safe architecture (no schema rewrite of the
service layer). Atlas provides a managed replica set (required by Prisma's transactions) with a free
M0 tier. Document-shaped data (the block builder's payloads, per-project metadata, media records) fits
MongoDB's model naturally; the relational integrity that remains (users → projects, projects →
taxonomy) is handled by Prisma relations over reference arrays.

**Scalability**

- Atlas auto-scales (vertical + sharding when needed); M0 covers development and early production
- Document model avoids the join-table growth Postgres would incur for the M:N taxonomy

**Cost**

- Atlas M0 is free forever (512 MB); M2/M5 are low-cost paid tiers — no egress fees (unlike S3/R2)

**Performance**

- Multikey indexes on array fields (`technologies`, `categoryIds`) replace the Postgres GIN index
- Full-text search moves to Atlas Search (a later-phase add-on) rather than built-in FTS

**Future migration possibilities**

- Prisma ORM means the service layer is provider-aware; a future move back to a relational store is a
  schema + adapter change, not a rewrite of the API surface

---

# Authentication

## Better Auth (recommended) — or self-managed JWT + Argon2id

**Recommendation: [Better Auth](https://better-auth.com)** — a free, open-source, TypeScript-native authentication framework that owns its data in **your own PostgreSQL database**.

**Why**

- **Free and self-hosted** — no per-user pricing cliff ever (Auth0/Clerk free tiers end abruptly); your user table lives in your database
- Email/password, OAuth providers, sessions, email verification, password reset out of the box
- First-class support for roles/permissions (organization plugin) → covers the PRD's Owner/Editor RBAC and future Teams/Organizations
- Framework-agnostic: works with Next.js today and any future mobile client
- Modern, actively maintained, excellent docs; the strongest open-source successor in the space

**Self-managed alternative (as specified in PRD §13):** JWT access tokens + rotating refresh tokens, passwords hashed with **Argon2id**. Maximum control and learning value, more security-sensitive code to own. Either choice satisfies the same API contract; Better Auth simply implements the hard parts for you.

**Other alternatives:** Supabase Auth (great if you also adopt Supabase as the DB), Auth.js/NextAuth (fine for web-only, weaker for standalone APIs), Clerk (superb DX but paid at scale, closed source).

---

# ORM

## Prisma

**Why**

- **Type-safe queries end to end** — the schema file generates TypeScript types, so an invalid query is a compile error, not a runtime surprise
- Best-in-class migration system (`prisma migrate`) — schema changes are versioned, reviewable files
- **Prisma Studio** — a free visual database GUI included in the box
- The most beginner-friendly ORM documentation in the ecosystem

**Alternatives:** Drizzle ORM (lighter, closer to SQL, better for edge runtimes — the best alternative if you prefer writing SQL-shaped code), TypeORM/Sequelize (older, weaker type safety).

**Future scalability:** Prisma Accelerate adds connection pooling/caching when needed; the schema file doubles as living documentation of the data model.

---

# API Architecture

## REST (with OpenAPI documentation)

**Decision: REST.**

**Justification**

| Option | Verdict |
|---|---|
| **REST** ✅ | Universal: every client (browser, mobile app, third-party integration, webhook consumer) speaks it. Simplest to learn, cache (HTTP semantics + CDN), rate-limit, and secure. Versionable (`/api/v1`). The portfolio domain's data shapes are predictable — GraphQL's flexible querying solves a problem this project doesn't have |
| GraphQL | Adds a schema layer, resolver complexity, and caching difficulty; pays off with many diverse clients querying deeply nested data — not this project |
| tRPC | Wonderful DX in a pure TypeScript monolith, but couples clients to the TS ecosystem — hostile to the future public API and mobile expansion |

**Practices:** resource-oriented routes (`/api/v1/projects/:id/blocks`), Zod-validated request/response bodies, OpenAPI spec generated from Zod schemas (`zod-openapi`) so documentation never drifts, cursor-based pagination for lists.

---

# State Management

## TanStack Query (server state) + Zustand (client state)

**Why**

The critical insight: ~90% of an admin dashboard's "state" is **server state** (projects, media, analytics). **TanStack Query** manages fetching, caching, invalidation, optimistic updates, and background refresh — eliminating most hand-written state logic and loading-spinner bugs.

The small remainder of genuinely client-side state (sidebar open, editor drag state, unsaved-changes flag) goes in **Zustand** — a 1 kB store with no boilerplate, learnable in ten minutes.

**Alternatives:** Redux Toolkit (powerful, heavy for this scale), Jotai (fine, similar to Zustand), React Context alone (re-render and maintainability problems as the app grows).

**Future scalability:** this pairing is the current industry standard for React dashboards and scales to very large apps unchanged.

---

# Styling

## Tailwind CSS 4

**Why**

- Utility-first classes co-located with markup — no CSS-file archaeology, no naming debates, no dead styles
- Design tokens (spacing, color, type scale) enforce visual consistency automatically — a big deal for a solo builder without a design system team
- v4's CSS-first configuration and near-instant build engine
- The dominant styling choice of the modern React ecosystem — every component library and template speaks it

**Alternatives:** CSS Modules (fine, more discipline required), styled-components/Emotion (runtime cost, declining ecosystem), vanilla-extract (great but niche).

**Future scalability:** the theme layer makes future multi-brand/white-label theming (SaaS scenario) a token swap; purged output stays tiny no matter how large the app grows.

---

# Animation Library

## Motion (formerly Framer Motion)

**Why**

- Declarative animations as React props (`animate`, `whileHover`, layout transitions) — the easiest mental model for a React developer
- Handles the portfolio-critical moments: page transitions, scroll-triggered reveals, image gallery interactions, drag-and-drop feedback in the block editor
- Hardware-accelerated, respects `prefers-reduced-motion` for accessibility
- Open source (MIT), huge community, excellent docs

**Alternatives:** GSAP (the power tool for complex timeline/scroll choreography — now 100% free, a great *supplement* for hero animations), CSS transitions (use for trivial hovers), React Spring (physics-based, steeper API).

**Future scalability:** LazyMotion keeps the bundle small; the API scales from a fade-in to orchestrated multi-element sequences.

---

# UI Component Library

## shadcn/ui (on Radix UI primitives)

**Why it is the best long-term maintainability choice**

shadcn/ui is not an npm dependency — components are **copied into your codebase** as plain React + Tailwind files you own. Under the hood, behavior and accessibility (focus traps, keyboard nav, ARIA) come from **Radix UI** primitives.

- **Zero lock-in**: no breaking upstream releases can ever block you; you edit the component file directly
- Accessible by default (WCAG-conscious primitives)
- Ships exactly the pieces an admin panel needs: dialogs, dropdowns, tables, toasts, command palette, forms
- Pairs natively with Tailwind and the rest of this stack; the fastest-growing component approach in the React world

**Alternatives:** MUI (heavy, Material-branded look), Mantine (excellent, but a traditional dependency), Chakra (larger runtime), Ant Design (enterprise-styled, harder to customize).

**Future scalability:** because you own the code, the component set evolves into your private design system — precisely what a platform needs long-term.

---

# Forms

## React Hook Form

**Why** — performance by design (uncontrolled inputs, minimal re-renders — noticeable in the large forms of a CMS), tiny API (`register`, `handleSubmit`), first-class Zod integration via `@hookform/resolvers`, and shadcn/ui's form components are built around it. The de-facto standard with massive community support.

**Alternatives:** Formik (legacy, slower, less maintained), TanStack Form (promising, younger), plain controlled state (fine for one input, painful for a project-editor form).

---

# Validation

## Zod

**Why** — one schema is the **single source of truth** used four ways:

1. Frontend form validation (React Hook Form resolver)
2. Backend request validation (Express middleware)
3. Static types (`z.infer<typeof schema>`) — validation and types can never drift apart
4. Environment variable validation at boot (fail fast on misconfiguration)

TypeScript-first, zero dependencies, composable, the ecosystem default (shadcn, tRPC, OpenAPI generators all integrate with it).

**Alternatives:** Valibot (smaller bundle, younger), Yup (older, weaker inference), Joi (server-only heritage).

---

# Rich Text Editor

## Tiptap

**Why** — the PRD's Notion-style block-based Content Builder needs a **headless, extensible** editor, and Tiptap (built on the rock-solid ProseMirror engine) is exactly that:

- Headless: you render every node with your own React + Tailwind components → the editor looks native to your app
- Extension architecture maps 1:1 to custom block types (image, gallery, embed, code, quote…)
- Outputs structured JSON — ideal for storing block payloads in Postgres `JSONB`
- Open-source core (MIT), excellent docs, the most popular ProseMirror wrapper

**Alternatives:** BlockNote (Notion-style out of the box, built on Tiptap — a fast-track option worth evaluating first), Lexical (Meta's engine, powerful but lower-level), Editor.js (simpler but less active), Slate (flexible, notoriously fiddly).

---

# File Upload

## Server-streamed uploads to Cloudinary

**Why** — the authenticated admin uploads the file (multer memory storage) to a backend endpoint, which **streams it to Cloudinary** (`resource_type:"auto"` handles images + video). The backend stays in control: it authenticates the user, validates MIME/size, streams the buffer, records the `Media` row, and returns `secure_url`:

- Cloudinary owns storage, transformations, and the CDN — no self-managed image pipeline or S3 credentials
- Multer memory storage keeps files off local disk (ephemeral hosts safe); size caps enforced server-side
- Foundation scope = featured-image upload; the block gallery/video editor stays Phase 2

**Supporting libraries:** `cloudinary` + `multer` (+ `@types/multer`) on the server; **react-dropzone** for the drag-and-drop UI. (Supersedes the earlier R2 presigned-URL + Sharp design — see `plan.md` Risk R13.)

**Alternatives:** Presigned-URL direct-to-R2 + Sharp (more moving parts, egress-free), UploadThing (lovely DX, third-party dependency), Supabase Storage (great if on Supabase).

---

# Image Optimization

## Sharp (upload-time) + `next/image` (delivery-time)

**Strategy — optimize twice, at the two moments that matter:**

1. **On upload (Cloudinary, in the API):** the `upload_stream` call returns optimized `secure_url`s; thumbnail transformations are derived server-side. Cloudinary handles format re-encoding (WebP/AVIF), variants, and EXIF stripping — **Sharp is no longer needed** in the pipeline.
2. **On delivery (`next/image` or plain `<img>`):** Cloudinary's CDN serves cached derivatives worldwide with responsive transforms; lazy loading below the fold, priority loading for LCP hero images, blur-up placeholders, correct `width/height` to eliminate layout shift.

Served through **Cloudinary's CDN**, images are cached at the edge worldwide. This combination is the difference between a portfolio that scores 60 and one that scores 95+ on Core Web Vitals — with no self-managed image service.

---

# Cloud Storage

## Cloudinary

**Why**

- **Purpose-built media CDN + transformations** — upload once, deliver optimized derivatives (thumb/medium/full, WebP/AVIF) via URL transforms, cached at the edge worldwide.
- **Generous free tier** (25k image + 25k video transform credits/month, 25 GB storage) covers development and early production.
- SDK handles streaming uploads (`upload_stream`) and deletions; the `secure_url` drops straight into `<img>`/next/image — no self-managed image service.
- Pivoted from Cloudflare R2 (the S3-compatible direct-upload design is now superseded; see `plan.md` Risk R13 for upload-auth notes).

**Alternatives:** Cloudflare R2 + Sharp (more moving parts, egress-free but self-managed transforms), AWS S3 + CloudFront (enterprise-standard, egress fees), UploadThing (great DX, third-party), Supabase Storage (bundled).

---

# Email Service

## Resend

**Why** — the best developer experience in transactional email (clean SDK, 5-minute setup), **React Email** templates (write emails as React components — same skills as the rest of the stack), free tier of 3,000 emails/month (ample for contact-form notifications, password resets, share-link emails), and good deliverability.

**Alternatives:** Brevo (300/day free), Amazon SES (cheapest at scale, most setup friction), Postmark (superb deliverability, small free tier), Nodemailer + Gmail SMTP (dev-only; poor production deliverability).

**Future scalability:** paid tiers scale smoothly; because sending is isolated behind one small module, swapping providers later is a one-file change.

---

# Search

> **Pivot note:** the Postgres-FTS plan below is superseded by the MongoDB move. Mongo has no built-in
> FTS; use keyword filtering on indexed fields now (e.g. `technologies` array-contains) and adopt
> **Atlas Search** (Mongo-native full-text + faceting) as the Phase 2 search engine.

## Atlas Search first → Meilisearch when needed

**Phase 1 (launch): keyword filtering.** Filter on indexed scalar/array fields (title, slug, `technologies`, category/tag slugs). Zero extra infrastructure, more than fast enough for hundreds of projects.

**Phase 2 (if search becomes a headline feature): Atlas Search** (Mongo-native, typo-tolerant, faceting) or **Meilisearch** (open source, self-hostable on Railway/Fly) if run outside Atlas.

**AI phase: hybrid search** — Atlas Vector Search for semantic similarity, merged with keyword filters.

**Alternatives:** Algolia (superb but proprietary; free tier is small), Typesense (Meilisearch peer), Elasticsearch (operational overkill here).

---

# Analytics

## First-party analytics (own database) + Umami (optional dashboard)

**Primary: first-party** — the PRD explicitly requires Views/Analytics tables (project views, unique visitors, share-link clicks, referrers) in the product's own Postgres. This is maximally privacy-friendly (no third-party scripts, no cookies, no consent banner needed), and the data powers in-app admin dashboards.

**Supplementary: [Umami](https://umami.is)** — open-source, cookie-less, GDPR-friendly site analytics you can self-host free (or use their cloud free tier) for whole-site traffic trends without writing aggregation queries.

**Alternatives:** Plausible (excellent, open source; paid unless self-hosted), Vercel Analytics (convenient, limited free events), Google Analytics (free but privacy-hostile and consent-banner-inducing — avoid for a portfolio).

---

# Monitoring

## Sentry (errors) + UptimeRobot (availability) + platform metrics

- **Sentry** — error tracking for both Next.js and Express with source maps, release tagging, and performance tracing. Free tier (5K errors/month) is plenty; open-source and self-hostable if ever needed.
- **UptimeRobot** — free uptime checks (50 monitors) with email alerts; pings the public site and the API health endpoint (`/api/v1/health`).
- **Platform dashboards** — Vercel (web vitals, function logs) and Railway (CPU/memory/logs) provide infrastructure metrics at no cost.
- **Structured logging** — **Pino** in the API (fast JSON logs) so platform log search is actually useful.

---

# Deployment

## Frontend → Vercel

| Pros | Cons |
|---|---|
| Made by the Next.js team — zero-config SSG/ISR/edge support | Function execution limits on free tier |
| Global CDN, automatic HTTPS, preview deployments per PR | Commercial-use gray area on Hobby tier if the portfolio becomes a business |
| Generous free tier (100 GB bandwidth/month) | Lock-in is mild but real (ISR specifics) |

*Alternatives:* Netlify, Cloudflare Pages (excellent, tightest R2 pairing).

## Backend → Railway (primary) / Render / Fly.io

| Pros | Cons |
|---|---|
| Deploy an Express app + Postgres in minutes from GitHub | Free trial credit, then ~$5/month — the one small unavoidable cost if you outgrow free options |
| Persistent processes (no cold starts), built-in metrics/logs | |

*Free-longer alternatives:* Render free web service (spins down after idle → cold starts ~30 s — acceptable for a low-traffic start, poor for an admin panel you use daily), Fly.io (tiny free allowances). *Cost-control alternative:* a $4–6 VPS (Hetzner) + **Coolify** (open-source self-hosted PaaS) + Docker — full control, fixed cost, more ops responsibility.

## Database → Neon (primary) / Supabase / Railway Postgres

| Pros | Cons |
|---|---|
| Neon: serverless Postgres, real free tier, scales to zero, branching (per-PR database copies!) | Cold resume ~1 s after idle on free tier |
| Supabase: 500 MB free + bundled auth/storage/realtime | Free projects pause after 1 week inactivity |
| Railway: co-located with the API, simplest networking | Counts against the same paid plan |

## Storage → Cloudflare R2

| Pros | Cons |
|---|---|
| Zero egress + 10 GB free + free CDN in front | Requires a Cloudflare account/domain setup |
| S3-compatible → no lock-in | Slightly younger than S3 (mature since 2022) |

**CI/CD for all of it: GitHub Actions** — free for public/small-private repos; lint → typecheck → test → deploy on every push.

---

# Development Tools

| Category | Recommendation | Why |
|---|---|---|
| **Package Manager** | **pnpm** | Fastest installs, strict dependency isolation, built-in workspaces for the monorepo |
| **Code Formatter** | **Prettier** | Zero-debate formatting; format-on-save |
| **Linter** | **ESLint 9** (flat config) + `typescript-eslint` | Catches real bugs (unused vars, unsafe async, exhaustive hooks deps) |
| **Git Hooks** | **Husky + lint-staged** | Pre-commit: format + lint only staged files — broken code never enters history |
| **Commit Convention** | **Conventional Commits** (`feat:`, `fix:`, `chore:`) + commitlint | Readable history; enables automated changelogs/releases later |
| **Environment Management** | `.env` files + **Zod-validated `env.ts`** (T3-env pattern) | App refuses to boot with missing/invalid config — kills a whole class of deployment bugs |
| **API Testing** | **Bruno** (open source, offline, git-friendly collections) — or Hoppscotch | Postman alternative without account/cloud requirements |
| **Database GUI** | **Prisma Studio** (free, included) + **TablePlus/Beekeeper Studio** for raw SQL | Visual data editing during development |
| **Design Tools** | **Figma** (free tier) + **Excalidraw** (diagrams) + **Lucide** (icons, MIT) | Standard, free, collaborative |
| **Testing** | **Vitest** (unit) + **Playwright** (E2E) + Testing Library | Fast, modern, one config style across the monorepo |
| **Monorepo** | **Turborepo** on pnpm workspaces | Cached, parallel builds across `apps/` and `packages/` |
| **Runtime manager** | **fnm** or **Volta** + `.nvmrc` | Everyone (and CI) on the same Node version |

---

# Folder Structure Philosophy

**Recommendation: a pnpm/Turborepo monorepo, feature-modular inside each app.**

```
portfolio/
├── apps/
│   ├── web/                  # Next.js — public site + admin dashboard
│   │   └── src/
│   │       ├── app/          # routes: (public)/, admin/, api/ (thin proxies only)
│   │       ├── features/     # ★ feature modules: projects/, media/, auth/, analytics/
│   │       │   └── projects/ # components/, hooks/, api.ts, types.ts — everything co-located
│   │       ├── components/ui/  # shadcn/ui primitives
│   │       └── lib/          # api-client, utils, env
│   └── api/                  # Express REST API
│       └── src/
│           ├── modules/      # ★ same feature modules: routes + service + repository per domain
│           ├── middleware/    # auth, rate-limit, validation, error-handler
│           ├── lib/          # db (prisma), storage (r2), email (resend), logger
│           └── server.ts
├── packages/
│   ├── shared/               # ★ Zod schemas + TypeScript types used by BOTH apps
│   ├── database/             # Prisma schema + migrations + seed
│   └── config/               # shared eslint/tsconfig presets
└── turbo.json / pnpm-workspace.yaml
```

**The philosophy: organize by feature, not by file type.** Everything about "projects" lives in one folder per app — screens, hooks, API calls, and the server module. Benefits:

- **Beginner-friendly navigation** — to change a feature, you open one folder
- **Deletion-safe** — removing a feature is removing folders, not hunting through global `controllers/`, `services/`, `utils/`
- **Microservice-ready** — each `api/src/modules/*` is already shaped like a service; extraction later is a file move plus a deployment
- **The `shared` package is the keystone** — one Zod schema validates the form in the browser *and* the request on the server, and generates the types both sides import

---

# Security Stack

| Concern | Tool / Practice |
|---|---|
| **Authentication** | Better Auth (or JWT access + rotating refresh tokens); passwords hashed with **Argon2id**; short-lived access tokens; httpOnly + Secure + SameSite cookies for web sessions |
| **Authorization** | Role-based middleware (`requireRole('owner')`) enforced **server-side on every route**; row-level ownership checks in services; invite-only admin accounts (no public admin signup — PRD A2) |
| **Rate Limiting** | `express-rate-limit` + **Upstash Redis** store (survives restarts/multiple instances); strict buckets on login, contact form, and share-link resolution |
| **CORS** | `cors` middleware with an **explicit allow-list** of your domains — never `*` on an authenticated API |
| **Helmet** | `helmet` for security headers: CSP, HSTS, `X-Content-Type-Options`, frame-ancestors, referrer policy |
| **Input Validation** | **Zod on every endpoint boundary** — body, params, query — rejecting unknown keys; file uploads validated by real MIME sniffing + size caps |
| **CSRF** | SameSite=Lax/Strict cookies + origin verification; CSRF tokens on any cookie-authenticated state-changing route |
| **XSS Protection** | React's default escaping; **sanitize the Custom HTML/Embed blocks server-side with DOMPurify (isomorphic) before storage AND at render** (defense in depth, PRD A6); strict CSP as the backstop |
| **SQL Injection Prevention** | Prisma parameterizes every query by construction; no string-concatenated SQL, ever; `$queryRaw` only with tagged templates |
| **Secrets & supply chain** | Zod-validated env at boot; secrets only in platform env vars (never committed); `pnpm audit` + GitHub Dependabot alerts; least-privilege R2 API tokens |

---

# Performance Optimization Stack

| Layer | Approach |
|---|---|
| **Caching** | ISR for public pages (rebuild-on-change, serve-from-cache always); TanStack Query cache client-side; **Upstash Redis** for hot API data (published project lists, share-link lookups); HTTP `Cache-Control`/ETag on API responses |
| **CDN** | Vercel Edge Network (pages) + **Cloudflare CDN** (R2 media) — everything static is served from the edge, worldwide, free |
| **Lazy Loading** | `next/image` lazy loading below the fold; `next/dynamic` for heavy admin-only components (Tiptap editor, charts) so visitors never download them |
| **Code Splitting** | Automatic per-route splitting in Next.js App Router; React Server Components ship zero JS for static content |
| **Image Optimization** | The Sharp + `next/image` + AVIF/WebP pipeline described above — typically the single largest performance win for a portfolio |
| **Bundle Optimization** | `@next/bundle-analyzer` in CI to catch bloat; tree-shakeable imports (Lucide per-icon, LazyMotion); font subsetting via `next/font` (self-hosted, zero layout shift) |
| **Database** | Indexes on every foreign key + query-driven composite indexes; cursor pagination; Prisma `select` to avoid over-fetching; connection pooling (Neon/PgBouncer) |
| **Verification** | Lighthouse CI in GitHub Actions — performance budgets enforced on every PR, so regressions are caught before deploy |

---

# AI Ready Architecture

This stack makes AI features **additive** — no architectural change is needed for any of the following:

- **OpenAI / Anthropic APIs** — official TypeScript SDKs drop straight into Express service modules. Use cases: draft case-study text, generate project summaries, auto-tag media, alt-text generation. The **Vercel AI SDK** (`ai` package) provides one unified interface over OpenAI, Anthropic, and Google models with streaming built in.
- **Local AI models** — **Ollama** exposes an OpenAI-compatible HTTP endpoint, so swapping a cloud model for a local Llama model is a base-URL change in one config file. Sharp pairs with ONNX-runtime models for local image tasks.
- **Vector database** — **`pgvector`** inside the PostgreSQL you already run. Embeddings live in a column next to the content they describe; one SQL query joins semantic similarity with relational filters ("similar projects that are published and tagged 'branding'"). No second database to operate.
- **RAG** — the CMS is the corpus: chunk project blocks and blog posts, embed on save (a Prisma middleware/hook), retrieve top-k by cosine similarity, feed into the model. All within the existing API.
- **AI Chat** — a "chat with my portfolio" assistant for visitors: an Express route streams model responses (Vercel AI SDK `streamText`) grounded in RAG results; the React `useChat` hook renders it. Rate-limited by the same Upstash middleware.
- **AI Search** — hybrid retrieval: Postgres FTS (keywords) + pgvector (meaning), merged with reciprocal-rank fusion — a genuinely modern search feature with zero new infrastructure.

Because API keys sit server-side in validated env vars, and every AI feature is just another Express module + React feature folder, each one ships independently.

---

# Future Expansion

| Direction | How this stack supports it |
|---|---|
| **SaaS** | Postgres + Prisma handle a `tenant_id` (or workspace) column pattern cleanly; Better Auth's organization plugin manages accounts; **Stripe** (free to integrate) drops in for billing without touching existing modules |
| **Multi-tenancy** | Start with row-level tenancy (tenant column + Postgres Row-Level Security policies); graduate to schema-per-tenant if enterprise isolation is ever demanded — both are standard Postgres patterns |
| **Teams / Organizations** | The Owner/Editor RBAC generalizes: roles become rows, permissions become policy checks in the same authorization middleware |
| **Enterprise features** | Audit logs (append-only Postgres table), SSO (Better Auth SAML/OIDC plugins), custom domains (Vercel/Cloudflare APIs support programmatic domain attachment — also powers the shareable-links-on-custom-domains feature) |
| **Mobile apps** | The REST API is already client-agnostic; **React Native + Expo** reuses TypeScript skills, Zod schemas from `packages/shared`, and TanStack Query knowledge directly |
| **Desktop apps** | **Tauri** (or Electron) wraps the existing web admin into a desktop app with near-zero new code |
| **Microservices** | Feature-modular monolith → extract a module (e.g., media processing, analytics ingestion) into its own Node/Hono service behind the same API gateway when — and only when — scale demands it |
| **Event-driven architecture** | Start with **BullMQ** (Redis-backed job queues on the Upstash instance you already have) for async work (image processing, emails, webhooks); Postgres `LISTEN/NOTIFY` or a managed queue slots in later without redesign |

The through-line: **nothing in this stack has to be thrown away** to reach any of these futures. Each expansion is an addition to a boundary that already exists.

---

# Recommended Final Stack

| Layer | Recommended Technology | Reason |
|---|---|---|
| Language | TypeScript 5+ | One typed language end-to-end; shared types & schemas |
| Frontend | Next.js 15 (App Router) + React 19 | SSG/ISR for SEO + admin dashboard in one framework |
| Styling | Tailwind CSS 4 | Fast, consistent, token-driven styling |
| UI Components | shadcn/ui + Radix UI | Accessible components you own — zero lock-in |
| Animation | Motion (Framer Motion) | Declarative, performant portfolio animations |
| State | TanStack Query + Zustand | Server-state done right + minimal client state |
| Forms | React Hook Form | Performant forms, native Zod integration |
| Validation | Zod | One schema → client validation, server validation, types |
| Rich Text | Tiptap (ProseMirror) | Headless, extensible block editor → JSONB storage |
| Backend | Node.js 22 + Express 5 | API-first, largest ecosystem, easiest to learn |
| ORM | Prisma (provider `mongodb`) | Type-safe queries, `db push`, Prisma Studio |
| Database | MongoDB Atlas (M0) | Document model + reference-array M:N, free tier, no egress |
| Auth | Better Auth (or JWT + Argon2id) | Free, open source, data in your own DB, RBAC-ready |
| API Style | REST + OpenAPI | Universal, cacheable, mobile- and integration-ready |
| Cache / Queue | Upstash Redis (+ BullMQ later) | Rate limiting, hot caching, future job queues |
| File Storage | Cloudinary | Media CDN + transforms, 25 GB free, edge-cached |
| Uploads | multer + Cloudinary `upload_stream` + react-dropzone | Server-validated, streamed to Cloudinary, sanitized |
| Images | Cloudinary transforms + `next/image` | Core-Web-Vitals-grade delivery at zero cost |
| Email | Resend + React Email | Best DX, 3K free emails/month |
| Search | Atlas Search → Meilisearch | Mongo-native later; keyword now via array filters |
| Analytics | First-party (own DB) + Umami | Privacy-friendly, no consent banner, in-app dashboards |
| Monitoring | Sentry + UptimeRobot + Pino | Errors, uptime, structured logs — all free tiers |
| Hosting — Frontend | Vercel | Best Next.js host, generous free tier |
| Hosting — Backend | Railway (or Render / VPS+Coolify) | Simple managed Node + Postgres |
| Hosting — Database | Neon | Serverless Postgres, real free tier, DB branching |
| CI/CD | GitHub Actions | Free, integrated, gates every merge |
| Tooling | pnpm + Turborepo + ESLint + Prettier + Husky | Fast, consistent, protected codebase |
| Testing | Vitest + Playwright | Fast unit + reliable E2E across the monorepo |

---

# Conclusion

This stack is the best long-term investment for this project because it optimizes for the three phases the product will actually live through:

**Today — a beginner building a portfolio.** Every choice is the most-documented, most-taught option in its category (Next.js, Express, Prisma, Tailwind, Postgres). One language everywhere. Free tiers cover 100% of development and the first years of production. When you get stuck, the answer is a search away — and the tooling (TypeScript, Zod, ESLint, Husky) actively catches mistakes before they ship.

**Tomorrow — a growing platform.** The CMS, blog, gallery, share links, analytics, search, and AI features all land inside boundaries that already exist: a new Prisma model, a new Express module, a new feature folder, a new Zod schema. SEO and performance are structural properties of SSG + CDN + image pipeline, so the site stays fast as content grows. Nothing on this list is at risk of abandonment — these are the center-of-gravity tools of the 2026 web ecosystem, each with massive communities and corporate or foundation backing.

**Eventually — possibly a product.** If the portfolio becomes a multi-user SaaS, the stack is already shaped for it: an API-first REST backend for mobile clients, Postgres patterns for multi-tenancy, RBAC that generalizes to teams, Redis for queues and events, a modular monolith that extracts into microservices, and `pgvector` + the AI SDK for intelligent features. The migration path at every layer is an *addition*, not a rewrite.

Just as importantly, this stack **avoids unnecessary complexity**: no Kubernetes, no GraphQL federation, no separate search cluster or vector database on day one — each of those has a documented on-ramp for the moment it's genuinely needed, and not before. That discipline — powerful defaults now, clear escape hatches later — is what makes this a stack you can learn in weeks, run for pennies, and grow for years.
