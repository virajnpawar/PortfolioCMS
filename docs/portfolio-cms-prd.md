# Portfolio Website & Content Management System

## Product Requirements Document

| Field             | Value                                          |
| ----------------- | ---------------------------------------------- |
| **Document Type** | Full-Stack Product Requirements Document (PRD) |
| **Working Title** | Portfolio CMS                                  |
| **Version**       | 1.0                                            |
| **Date**          | July 5, 2026                                   |
| **Status**        | Draft — Ready for Development Estimation       |
| **Prepared For**  | Development Team / Engineering Partner         |
| **Prepared By**   | Product & Engineering Planning (Claude)        |

---

## Table of Contents

1. [Project Overview](#1-project-overview)
2. [Vision](#2-vision)
3. [Goals](#3-goals)
4. [Target Users](#4-target-users)
5. [User Roles](#5-user-roles)
6. [Complete Website Sitemap](#6-complete-website-sitemap)
7. [User Flow](#7-user-flow)
8. [System Architecture](#8-system-architecture)
9. [Frontend Structure](#9-frontend-structure)
10. [Backend Structure](#10-backend-structure)
11. [Database Design](#11-database-design)
12. [API Architecture](#12-api-architecture)
13. [Authentication Flow](#13-authentication-flow)
14. [Admin Dashboard](#14-admin-dashboard)
15. [Project Management Module](#15-project-management-module)
16. [Content Builder](#16-content-builder)
17. [Public Portfolio](#17-public-portfolio)
18. [Contact System](#18-contact-system)
19. [SEO Strategy](#19-seo-strategy)
20. [Performance Optimization](#20-performance-optimization)
21. [Security](#21-security)
22. [Future Features](#22-future-features)
23. [Folder Structure](#23-folder-structure)
24. [Development Roadmap](#24-development-roadmap)
25. [Recommended Tech Stack](#25-recommended-tech-stack)
26. [Wireframe Diagrams (ASCII)](#26-wireframe-diagrams-ascii)
27. [Screen by Screen UI Description](#27-screen-by-screen-ui-description)
28. [Feature Checklist](#28-feature-checklist)
29. [MVP vs Future Release](#29-mvp-vs-future-release)
30. [Conclusion](#30-conclusion)

---

## 1. Project Overview

### 1.1 Summary

Portfolio CMS is a self-hosted, full-stack web application that pairs a fast, polished public-facing portfolio site with a purpose-built content management system for a single creative professional (or small studio) to run it. Rather than adapting a generic website builder or a heavyweight CMS like WordPress, this product is a lightweight, block-based CMS designed **specifically** around how creative work is presented: projects with rich media, flexible case-study layouts, and controlled distribution (including private links for unpublished work).

The system has two faces:

- **Public Portfolio** — a visitor-facing site (Home, Projects, Project Detail, Contact) optimized for speed, SEO, and storytelling.
- **Admin Panel** — a private dashboard where the owner creates and manages projects using a Notion-style drag-and-drop block editor, uploads and organizes media, reviews analytics, and controls exactly who can see what.

### 1.2 Problem Statement

Creative professionals currently choose between three imperfect options:

| Option                                         | Limitation                                                                                                                                                                       |
| ---------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Website builders (Squarespace, Wix, Framer)    | Fast to launch but shallow customization for case-study storytelling; project pages are templated, not block-based; no fine-grained access control for sharing unpublished work. |
| General-purpose CMS (WordPress + page builder) | Powerful but heavy, plugin-dependent, frequently targeted by attackers, and not tailored to a "projects as first-class content" data model.                                      |
| Hand-coded static portfolio                    | Fully custom but requires a code deploy for every content change — the owner can't add a project, fix a typo, or reorder case studies without developer involvement.             |

None of these give a non-technical (or time-constrained) owner a **safe, fast, self-service way to publish and manage project case studies**, while still giving developers a codebase they can extend indefinitely.

### 1.3 Solution

Portfolio CMS solves this by giving the owner a purpose-built editing experience (the Content Builder) backed by a real database and API — so publishing a new project is a content operation, not a code deploy — while keeping the public site statically-rendered-fast for visitors and search engines.

### 1.4 Key Differentiators

- **Block-based Content Builder** purpose-built for project case studies (not generic page building), supporting 13 block types with drag/drop reordering, live preview, and autosave.
- **Secure Shareable Links** that let the owner send an unpublished or hidden project to a client or recruiter without making it publicly visible or indexable — with expiry windows and per-link analytics.
- **Built-in analytics** (views, unique visitors, link clicks, traffic sources) without a third-party dependency, stored in the product's own database.
- **Production-grade security posture** from day one: hashed passwords, rate-limited endpoints, sanitized custom HTML, role-based access — appropriate for a system that accepts arbitrary HTML/embed input.

### 1.5 Assumptions & Interpretations

The source brief is intentionally thorough, but a few points are open to interpretation. Per instructions, this PRD makes explicit, documented assumptions rather than pausing for clarification. **These are the load-bearing assumptions; please flag any that don't match your intent before development begins:**

| #  | Topic                               | Assumption                                                                                                                                                                                                                                                                                                                                      | Rationale                                                                                                                                                                                                        |
| -- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| A1 | Ownership model                     | Single primary owner ("Owner" role), with optional secondary "Editor" collaborators the Owner explicitly invites. Not a multi-tenant SaaS (i.e., this is **one** portfolio instance, not a platform hosting many users' portfolios).                                                                                                            | The brief describes "the owner" in the singular and a personal/studio portfolio, not a multi-tenant product.                                                                                                     |
| A2 | Admin "Sign Up"                     | Public, unauthenticated admin self-registration is **not** implemented. The first Owner account is created via a secure one-time setup step during deployment; any additional Editor accounts are created via an **invite-only** flow gated behind an existing Owner.                                                                           | An open `/admin/register` endpoint on a single-owner portfolio is a direct account-takeover risk. This is the single most important security-motivated deviation from the literal brief — see §13.               |
| A3 | "Private" vs. "Hidden" visibility   | `Hidden` = excluded from public listings/sitemap but still reachable via direct URL knowledge; `Private` = additionally requires a valid Share Link token to view at all (HTTP 404 without one). `Featured` is treated as an independent boolean flag, not a mutually-exclusive status, since a **Published** project can also be **Featured**. | The brief lists Draft/Published/Hidden/Featured/Private/Archive together as "Visibility," but several are logically orthogonal (a status vs. a flag). This resolution keeps the data model normalized — see §11. |
| A4 | Scale target                        | Built for a single creative professional's portfolio: dozens to low hundreds of projects, media library in the low tens of GB, moderate traffic (up to \~100K monthly visits comfortably on the recommended stack). Architecture allows scaling further, but the PRD does not over-engineer for multi-tenant/enterprise scale.                  | Keeps recommendations grounded and cost-appropriate; scalability notes are called out separately where relevant.                                                                                                 |
| A5 | Deployment context                  | Cloud-hosted (not on-premise), using managed services to minimize operational burden for a small team or solo developer, with a self-hosted/VPS alternative noted for cost-sensitive scenarios.                                                                                                                                                 | Reasonable default for a modern 2026 web product; alternatives documented in §25.                                                                                                                                |
| A6 | "Custom HTML" & "Embed Code" blocks | Available to the Owner/Editor only (never to public visitors), but still passed through server-side sanitization before storage and before render, as defense-in-depth against stored XSS.                                                                                                                                                      | Even trusted-input systems get compromised accounts or copy-pasted malicious snippets; sanitizing costs little and closes a real risk. See §21.                                                                  |
| A7 | Analytics                           | Built as a first-party, privacy-conscious event/pageview system (own database tables) rather than embedding a third-party analytics script by default, since the brief explicitly asks for Views/Analytics database tables. A privacy-friendly third-party tool is noted as an optional addition, not a replacement.                            | Matches the brief's explicit schema requirements and avoids cookie-consent complexity for a simple portfolio.                                                                                                    |

### 1.6 Document Scope

This PRD covers product rationale, information architecture, UI/UX specification, system and database architecture, API design, security posture, and delivery planning in enough depth that a development team can begin sprint planning and implementation directly from this document, without a separate technical design phase for the MVP.

---

## 2. Vision

### 2.1 Vision Statement

> To be the fastest, most trustworthy way for a creative professional to turn their project work into a portfolio that feels hand-crafted — without writing code for every update.

### 2.2 Long-Term Direction

Portfolio CMS should grow from "a very good personal portfolio + CMS" into a small, opinionated platform for presenting creative work — one that could eventually power multiple portfolios (studios, small agencies, bootcamp graduates) from the same codebase, without ever feeling like a bloated general-purpose CMS. The roadmap in §22 and §29 deliberately separates "what ships now" from "what the architecture should not preclude later."

### 2.3 Guiding Principles

| Principle                                             | What it means in practice                                                                                                                                                              |
| ----------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Content changes should never require a deploy**     | Every piece of visible content (text, images, project data, site settings) lives in the database and is editable through the admin panel.                                              |
| **The public site is a guest, not a tenant**          | Visitors never authenticate, never wait on slow queries, and never see anything that isn't explicitly published — performance and correctness for anonymous traffic is non-negotiable. |
| **The owner is a trusted power user, not a stranger** | The admin experience can be information-dense and keyboard-driven (like Notion or Linear), because it's built for one person who uses it often, not for a mass audience.               |
| **Sharing shouldn't mean publishing**                 | The owner must be able to show unfinished or confidential work to a specific person without any public exposure.                                                                       |
| **Secure by default, not secure by configuration**    | Sensible, safe defaults (sanitized input, rate limits, hashed tokens) should be built-in, not opt-in flags a future developer might forget to enable.                                  |

---

## 3. Goals

### 3.1 Business / Product Goals

- Launch a production-ready MVP (see §29) that fully replaces the need for a third-party website builder or generic CMS.
- Reduce the time to publish a new project from "requires a code change" to **under 10 minutes** using only the admin panel.
- Support secure, controlled sharing of in-progress or confidential work with external parties (clients, recruiters) with zero public exposure risk.
- Establish an architecture that can absorb the 50+ future features in §22 without a rewrite.

### 3.2 User-Facing Goals (Visitor)

- A visitor can understand who the owner is and what they do within **5 seconds** of landing on the Home page (hero + intro).
- A visitor can find a relevant project via browse, filter, or search in **under 3 interactions**.
- Public pages achieve strong Core Web Vitals (targets defined in §20) on median mobile hardware.

### 3.3 User-Facing Goals (Owner/Admin)

- The Owner can create a fully-formed project (metadata + content blocks + media) without ever touching code or the database directly.
- The Owner can generate a time-boxed, revocable share link for any project in **under 15 seconds**.
- The Owner can see, at a glance, how each project is performing (views, unique visitors) from the dashboard home.

### 3.4 Technical Goals

- 100% of admin-mutating endpoints enforce authentication, authorization, validation, and rate limiting.
- Public pages are pre-rendered/cached wherever possible; no public route should perform an uncached full-table scan.
- The system must be deployable by a small team (1–3 developers) using well-documented, mainstream technology (§25), not exotic or bleeding-edge tooling.
- All schema and API contracts are defined before UI implementation begins (this document + §11/§12 are the source of truth).

---

## 4. Target Users

### 4.1 Primary Persona — "The Owner"

> **Maya, 29, Product Designer & Frontend Developer (Freelance)**
> Maya wants a portfolio that reflects the quality of her actual work — not a template everyone recognizes. She updates it every few weeks with new case studies, often wants to share a work-in-progress with a client before it's public, and has no patience for redeploying a static site just to fix a typo. She is comfortable with a dashboard as information-dense as Notion or Linear, but has limited time to learn a new tool.

**Needs:** fast project creation, flexible case-study layout, safe private sharing, confidence that the site looks professional without her personally tuning CSS.

### 4.2 Secondary Persona — "The Visitor"

> **Daniel, 34, Engineering Manager, evaluating Maya for a contract**
> Daniel arrives from a shared link or search result. He skims the homepage, jumps to 2–3 relevant projects, checks the tech stack used and the outcome, and either downloads a resume or opens the contact form. He will not tolerate a slow-loading site or a broken mobile layout — he'll simply leave.

**Needs:** fast load, clear navigation, credible case-study detail, an easy way to make contact.

### 4.3 Tertiary Persona — "The Collaborator / Editor" (Future-enabled, not MVP-required)

> An assistant, co-founder, or studio partner the Owner occasionally invites to help manage content, with fewer privileges than the Owner (e.g., cannot manage other admins or danger-zone settings).

### 4.4 Quaternary Persona — "The Trusted Recipient"

> A client, recruiter, or collaborator who receives a **Share Link** to a specific project. They are never asked to create an account; the link itself is their credential, valid only within its configured window.

---

## 5. User Roles

### 5.1 Role Definitions

| Role                     | Description                                                                                                                                                                                                                | Authentication                                                        |
| ------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------- |
| **Owner**                | Full control: all projects, settings, admin management, danger-zone actions (delete admin, rotate secrets, etc.). Exactly one Owner exists per instance in the MVP.                                                        | Email + password (JWT session)                                        |
| **Editor**               | Can create/edit/publish projects, manage media, view analytics. Cannot manage other admin accounts, cannot change global site settings, cannot generate/revoke Share Links for projects they didn't create (configurable). | Email + password (JWT session), account created via Owner invite only |
| **Visitor (Public)**     | Unauthenticated. Can browse, search, and view **Published** (and **Featured**) projects, submit the contact form.                                                                                                          | None                                                                  |
| **Share Link Recipient** | Unauthenticated, but holds a bearer token (the link itself) granting time-boxed access to exactly one **Hidden** or **Private** project.                                                                                   | Token in URL, validated server-side per request                       |

### 5.2 Permission Matrix

| Capability                         |        Owner       |      Editor      | Visitor |     Share Link Recipient    |
| ---------------------------------- | :----------------: | :--------------: | :-----: | :-------------------------: |
| View published projects            |          ✅         |         ✅        |    ✅    |              ✅              |
| View draft/hidden/private projects |          ✅         | ✅ (own + shared) |    ❌    | ✅ (only the linked project) |
| Create / edit / delete projects    |          ✅         |         ✅        |    ❌    |              ❌              |
| Publish / unpublish projects       |          ✅         |         ✅        |    ❌    |              ❌              |
| Upload / manage media              |          ✅         |         ✅        |    ❌    |              ❌              |
| Create / revoke Share Links        |          ✅         | ✅ (own projects) |    ❌    |              ❌              |
| View analytics                     |          ✅         |         ✅        |    ❌    |              ❌              |
| Manage site-wide Settings          |          ✅         |         ❌        |    ❌    |              ❌              |
| Invite / remove admin accounts     |          ✅         |         ❌        |    ❌    |              ❌              |
| Submit contact form                | ❌ (not applicable) |         ❌        |    ✅    |              ✅              |

> **Note:** The Editor role is architected for from day one (roles table, permission checks) but is not required to be exposed in the MVP UI if a single-owner launch is preferred — see §29.


---

## 6. Complete Website Sitemap

### 6.1 Public Site

```
/                               Home
/projects                       Project List (browse, filter, search)
/projects/[slug]                Project Detail
/contact                        Contact Page
/shared/[token]                 Share Link viewer (unlisted, token-gated)
/resume                         Resume redirect/download (optional static route)
/sitemap.xml                    Auto-generated sitemap (published projects only)
/robots.txt                     Static, references sitemap
/404                            Not found
/500                            Server error (generic, no stack traces)
```

### 6.2 Admin Panel (all routes below `/admin`, auth-gated except `/admin/login`)

```
/admin/login                    Admin login
/admin/forgot-password           Request password reset
/admin/reset-password/[token]    Reset password form
/admin                           Dashboard home (stats, recent activity)
/admin/projects                  Project list (draft/published/hidden/archived)
/admin/projects/new              Project editor — metadata step
/admin/projects/[id]/edit        Project editor — metadata + settings
/admin/projects/[id]/builder     Content Builder (block editor)
/admin/projects/[id]/share       Share Link management for this project
/admin/projects/[id]/analytics   Per-project analytics
/admin/media                     Media Library
/admin/analytics                 Site-wide analytics overview
/admin/contacts                  Contact form submissions inbox
/admin/settings                  Site settings (SEO defaults, social links, resume, availability)
/admin/settings/admins           Manage admin accounts (Owner only)
/admin/settings/security         Sessions, 2FA (future), audit log (future)
```

### 6.3 Sitemap Diagram

```
                                   ┌───────────────┐
                                   │   Visitor     │
                                   └───────┬───────┘
                                           │
                 ┌─────────────────────────┼─────────────────────────┐
                 │                         │                         │
           ┌─────▼─────┐            ┌──────▼──────┐           ┌──────▼──────┐
           │   Home    │            │  Projects   │           │   Contact   │
           └───────────┘            └──────┬──────┘           └─────────────┘
                                            │
                                   ┌────────▼────────┐
                                   │ Project Detail   │
                                   │ (by slug)        │
                                   └────────┬─────────┘
                                            │
                                   ┌────────▼────────┐
                                   │ Shared Link view │◄─── token from Admin
                                   │ (if applicable)  │
                                   └──────────────────┘

                                   ┌───────────────┐
                                   │  Owner/Editor │
                                   └───────┬───────┘
                                           │ authenticate
                                   ┌───────▼───────┐
                                   │ Admin Dashboard│
                                   └───────┬───────┘
             ┌───────────┬────────────────┼───────────────┬────────────┐
       ┌─────▼────┐ ┌────▼─────┐   ┌──────▼──────┐  ┌─────▼─────┐ ┌────▼────┐
       │ Projects │ │  Media   │   │  Analytics  │  │ Contacts  │ │ Settings │
       └─────┬────┘ └──────────┘   └─────────────┘  └───────────┘ └─────────┘
             │
      ┌──────▼───────┐
      │ Content       │
      │ Builder +     │
      │ Share Links   │
      └───────────────┘
```

---

## 7. User Flow

### 7.1 Visitor Flow — Discovering a Project

```
 [Land on Home] 
       │
       ▼
 [Read hero / skills / featured projects]
       │
       ├──► [Click a Featured Project] ───────────┐
       │                                           │
       ▼                                           │
 [Go to Projects page]                             │
       │                                           │
       ▼                                           │
 [Filter / Search / Sort]                          │
       │                                           │
       ▼                                           │
 [Open Project Card] ◄──────────────────────────────┘
       │
       ▼
 [Project Detail Page: read blocks, view gallery, view tech stack]
       │
       ├──► [Prev / Next / Related Project] (loop)
       │
       ▼
 [Contact Page] ──► [Submit form] ──► [Success message]
```

### 7.2 Admin Flow — Publishing a New Project

```
 [Login] ──► [Dashboard]
                │
                ▼
        [Projects → Add Project]
                │
                ▼
     [Fill metadata: title, slug, excerpt,
      categories, tags, tech used, client...]
                │
                ▼
        [Open Content Builder]
                │
                ▼
   [Add / drag / reorder blocks] ──► [Autosave (draft)]
                │
                ▼
          [Live Preview]
                │
                ▼
     [Set status: Draft → Published]
                │
                ▼
      [Project live on /projects/:slug]
```

### 7.3 Share Link Flow — Sharing Unpublished Work

```
 Owner/Editor                         System                          Recipient
 ────────────                         ──────                          ─────────
 Open Project → "Share"
       │
       ▼
 Choose expiry (hrs/days/
 months/never) ───────────► Generate cryptographically
                             random token; store SHA-256
                             hash + expiry in DB
                                    │
                             ◄──────┘ Return share URL
       │
 Copy link, send to recipient ─────────────────────────────► Receives link
                                                                     │
                                                                     ▼
                                                          Opens /shared/:token
                                                                     │
                                                     ◄───────────────┘
                                          Server validates token hash,
                                          checks expiry & disabled flag
                                                     │
                                    ┌────────────────┴────────────────┐
                                    ▼                                 ▼
                             Valid & not expired               Invalid/expired/disabled
                                    │                                 │
                            Render project (read-only,          Render 404 — no
                            no indexing, log view)               indication a project
                                    │                              ever existed
                                    ▼
                          Log to share_link_views
                          (Owner sees in Analytics)
```

---

## 8. System Architecture

### 8.1 Architectural Style

**Recommendation: Modular monolith, decoupled frontend/backend, deployed as two services sharing one PostgreSQL database.**

A microservices split is not justified at this scale (§1.5, A4) — it would add operational overhead (service discovery, distributed tracing, inter-service auth) without a corresponding benefit for a single-tenant portfolio. A modular monolith on the backend (clear internal module boundaries — Auth, Projects, Content, Media, Analytics, Share Links, Settings, Contacts) gives nearly all the maintainability benefits of microservices with a fraction of the operational cost, and can be split out later **if and only if** a specific module (e.g., media processing) genuinely needs independent scaling.

### 8.2 High-Level Architecture Diagram

```
┌──────────────────────────────────────────────────────────────────────────┐
│                                  CLIENTS                                   │
│   Public Visitor Browser              Admin Browser (Owner/Editor)        │
└───────────────┬────────────────────────────────┬─────────────────────────┘
                │                                │
                ▼                                ▼
┌──────────────────────────────────────────────────────────────────────────┐
│                        CDN / Edge (Cloudflare)                            │
│         Static assets, image caching, DDoS/bot mitigation, TLS            │
└───────────────┬────────────────────────────────┬─────────────────────────┘
                │                                │
                ▼                                ▼
┌───────────────────────────────┐  ┌─────────────────────────────────────┐
│   FRONTEND (Next.js App)      │  │   Same Next.js app, /admin routes    │
│   SSG/ISR for public routes   │  │   CSR + client data fetching for     │
│   for speed + SEO             │  │   the dashboard (auth required)      │
└───────────────┬────────────────┘  └───────────────┬─────────────────────┘
                │                                    │
                └───────────────────┬────────────────┘
                                    ▼
                    ┌──────────────────────────────┐
                    │        REST API (Node.js)     │
                    │  Auth │ Projects │ Blocks      │
                    │  Media │ Analytics │ Shares     │
                    │  Settings │ Contacts            │
                    │  (Express/Fastify, layered:     │
                    │  routes → controllers →         │
                    │  services → data access)        │
                    └───────┬──────────────┬──────────┘
                            │              │
                 ┌──────────▼───┐   ┌──────▼─────────┐
                 │  PostgreSQL   │   │  Object Storage │
                 │  (Prisma ORM) │   │  (R2 / S3)      │
                 │  primary data │   │  media files     │
                 └──────────────┘   └─────────────────┘
                            │
                 ┌──────────▼───────────┐
                 │  Redis (Upstash)      │
                 │  rate limiting,       │
                 │  refresh-token/       │
                 │  session cache        │
                 └───────────────────────┘
                            │
                 ┌──────────▼───────────┐
                 │  Email Service         │
                 │  (Resend) — contact    │
                 │  form + password reset │
                 └───────────────────────┘
```

### 8.3 Layered Responsibilities

| Layer           | Responsibility                                                                   | Technology                             |
| --------------- | -------------------------------------------------------------------------------- | -------------------------------------- |
| Edge / CDN      | TLS termination, static + image caching, basic bot/DDoS mitigation               | Cloudflare                             |
| Presentation    | Rendering, routing, client-side interactivity, SEO tags                          | Next.js (App Router)                   |
| API             | Request validation, authentication/authorization, business logic orchestration   | Node.js + Express/Fastify + TypeScript |
| Domain/Service  | Core business rules (publishing rules, slug uniqueness, share-link expiry logic) | Plain TypeScript service modules       |
| Data Access     | Query building, transactions                                                     | Prisma ORM                             |
| Persistence     | Durable storage of structured data                                               | PostgreSQL                             |
| Object Storage  | Durable storage of binary media                                                  | Cloudflare R2 / AWS S3                 |
| Cache/Ephemeral | Rate-limit counters, short-lived session data                                    | Redis                                  |

### 8.4 Why Not a Single Unified Next.js Full-Stack App?

A unified Next.js app (API routes only, no separate backend) was considered and rejected as the primary recommendation for this PRD because:

- The brief asks for a distinct **Folder Structure** for "Frontend" and "Backend" (§23), implying a decoupled codebase is the intended shape.
- A standalone API is easier to reason about, test, and secure in isolation (e.g., applying rate limiting and auth middleware consistently across every mutation), and can be reused by a future mobile app or public API (§22) without duplicating logic inside the frontend framework.
- It keeps a clean separation so the frontend can be redeployed, cached, or even swapped independently of backend business logic.

Teams that strongly prefer a single codebase can still adapt this PRD to Next.js Route Handlers; the database schema, API contracts, and business rules in this document remain valid either way.

---

## 9. Frontend Structure

### 9.1 Framework & Rationale

**Next.js 15 (App Router) + React + TypeScript.**

| Reason                         | Detail                                                                                                                                                                                                    |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| SEO & performance              | Static Generation (SSG) + Incremental Static Regeneration (ISR) for public pages means visitors and crawlers get pre-rendered HTML, not a blank shell waiting on JavaScript.                              |
| One framework, two experiences | The same app serves the statically-optimized public site and the highly-interactive, client-rendered admin dashboard via route groups (`(public)` vs `(admin)`), avoiding two separate frontend projects. |
| Ecosystem maturity             | Largest React-based ecosystem for the libraries this project needs (image optimization, drag-and-drop, animation, forms).                                                                                 |
| Image handling                 | `next/image` gives responsive, lazy-loaded, automatically-optimized images out of the box — directly supporting §20.                                                                                      |

### 9.2 Rendering Strategy by Route

| Route                                | Strategy                                                                                                 | Why                                                                                              |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `/`, `/projects`, `/projects/[slug]` | ISR (revalidate on publish via on-demand revalidation, fallback periodic revalidation e.g. every 60 min) | Fast, cacheable, but reflects new/edited content quickly without a full rebuild                  |
| `/contact`                           | Static                                                                                                   | Content rarely changes                                                                           |
| `/shared/[token]`                    | Server-rendered, **no caching**, `noindex`                                                               | Must reflect live expiry state on every request; must never be cached at the edge or by crawlers |
| `/admin/**`                          | Client-rendered (CSR) behind auth, data fetched via API                                                  | Highly interactive, personalized, not cacheable or crawlable                                     |

### 9.3 State Management

| Concern                                                      | Tool                                                                        | Why                                                                                                                    |
| ------------------------------------------------------------ | --------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| Server state (projects, media, analytics data)               | **TanStack Query (React Query)**                                            | Caching, background refetch, optimistic updates for drag/drop reordering, request deduplication                        |
| Local/UI state (modal open, active block, sidebar collapsed) | **React** **`useState`/`useReducer`, Zustand for cross-component UI state** | Lightweight; no need for Redux-scale tooling at this size                                                              |
| Forms                                                        | **React Hook Form + Zod resolver**                                          | Performant uncontrolled forms with schema-based validation shared with the backend (via the shared-types package, §23) |
| Auth/session                                                 | **React Context** wrapping TanStack Query, hydrated from an `/auth/me` call | Single source of truth for "who is logged in" across the admin app                                                     |

### 9.4 Component Architecture

Feature-based organization (not strict atomic design) to keep related UI, hooks, and API calls colocated:

```
components/
├── ui/                  # Design-system primitives (Button, Input, Card, Modal, Badge, Tooltip...)
├── layout/              # AppShell, AdminSidebar, PublicHeader, PublicFooter
├── projects/            # ProjectCard, ProjectGrid, ProjectFilters, ProjectDetailView
├── content-builder/      # BlockList, BlockRenderer, block-type components, DragHandle, Toolbar
├── media/                # MediaLibraryGrid, MediaUploader, MediaPicker (modal)
├── analytics/            # StatCard, ViewsChart, TrafficSourceTable
├── share-links/          # ShareLinkList, CreateShareLinkForm, ExpiryPicker
└── forms/                # Reusable field components wired to React Hook Form
```

`ui/` primitives are built with **Tailwind CSS + shadcn/ui** (copy-in components, not a runtime dependency) so the design system stays fully customizable rather than fighting a third-party component library's constraints.

### 9.5 Key Frontend Libraries

| Purpose                                        | Library                                                     |
| ---------------------------------------------- | ----------------------------------------------------------- |
| Styling                                        | Tailwind CSS                                                |
| Component primitives                           | shadcn/ui (Radix UI under the hood — accessible by default) |
| Animation                                      | Framer Motion                                               |
| Drag & drop (content blocks, block reordering) | dnd-kit                                                     |
| Forms & validation                             | React Hook Form + Zod                                       |
| Server-state/caching                           | TanStack Query                                              |
| Charts (analytics)                             | Recharts                                                    |
| Rich text/inline formatting                    | Tiptap (ProseMirror-based) scoped to Paragraph/Quote blocks |
| Code syntax highlighting                       | Shiki                                                       |
| Theming (dark mode)                            | `next-themes`                                               |
| Icons                                          | lucide-react                                                |

---

## 10. Backend Structure

### 10.1 Framework & Rationale

**Node.js + Express.js + TypeScript** as the primary recommendation.

| Alternative considered       | Trade-off                                                                                                                            | Verdict                                                                                                                                                               |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Fastify**                  | Faster raw throughput, built-in schema validation                                                                                    | Excellent alternative; recommend if the team prioritizes performance headroom over the largest possible hiring pool/ecosystem. Everything in this PRD ports directly. |
| **NestJS**                   | Opinionated structure, built-in DI, great for large teams                                                                            | More ceremony than a single-owner-scale product needs; revisit if the team grows past \~5 backend engineers.                                                          |
| **Express.js (recommended)** | Slightly more boilerplate for validation, but the largest ecosystem, easiest onboarding, most StackOverflow/AI-assistant familiarity | **Chosen** — lowest implementation risk for a small team shipping quickly.                                                                                            |

### 10.2 Layered Backend Architecture

```
Request
   │
   ▼
┌─────────────────────┐
│ Middleware           │  helmet, cors, rate-limit, request-id, body-parser,
│                      │  auth (verify JWT), zod validation
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Routes               │  thin — map HTTP verb+path to controller function
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Controllers          │  parse/validate request, call service, shape response
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Services              │  business logic: "publish project," "create share
│ (domain layer)         │  link," "record view" — framework-agnostic
└─────────┬───────────┘
          ▼
┌─────────────────────┐
│ Data Access (Prisma)  │  queries, transactions
└─────────┬───────────┘
          ▼
      PostgreSQL
```

### 10.3 Backend Module Boundaries

```
src/
├── modules/
│   ├── auth/           # login, refresh, invite, password reset
│   ├── admins/         # admin account management (Owner-only actions)
│   ├── projects/       # CRUD, status transitions, duplication
│   ├── content-blocks/ # block CRUD + reorder
│   ├── media/          # upload, list, delete, thumbnail generation trigger
│   ├── categories-tags/
│   ├── share-links/     # generate, validate, revoke, analytics
│   ├── analytics/       # view tracking + aggregation queries
│   ├── contacts/        # public submission + admin inbox
│   └── settings/        # site-wide key/value settings
├── middleware/
├── lib/                 # prisma client, redis client, storage client, email client
├── utils/               # slugify, reading-time calculator, sanitizer
└── config/              # env validation (zod), constants
```

Each module owns its routes, controller, service, and Prisma queries — keeping the "modular" in modular monolith real rather than nominal.

### 10.4 Cross-Cutting Middleware

| Middleware                             | Purpose                                                                                           |
| -------------------------------------- | ------------------------------------------------------------------------------------------------- |
| `helmet`                               | Sets secure HTTP headers (HSTS, X-Content-Type-Options, etc.)                                     |
| `cors`                                 | Restricts API access to the known frontend origin(s)                                              |
| `express-rate-limit` (backed by Redis) | Per-IP and per-route limits, strictest on `/auth/*` and `/contact`                                |
| `requestId`                            | Attaches a UUID to each request for log correlation                                               |
| `authenticate`                         | Verifies JWT access token, attaches `req.admin`                                                   |
| `authorize(role)`                      | Enforces role checks (Owner-only routes)                                                          |
| `validate(schema)`                     | Zod-based request validation for body/query/params                                                |
| Centralized error handler              | Converts thrown errors into a consistent JSON error shape; never leaks stack traces in production |

### 10.5 Standard Error Response Shape

```json
{
  "error": {
    "code": "PROJECT_SLUG_TAKEN",
    "message": "A project with this slug already exists.",
    "field": "slug"
  }
}
```

---

## 11. Database Design

### 11.1 Engine

**PostgreSQL 16+.** Chosen over a document database because the domain is fundamentally relational (projects ↔ categories ↔ tags ↔ blocks ↔ views ↔ share links), and referential integrity (e.g., a deleted category cleanly detaching from projects) matters more here than horizontal write scale. JSONB columns are used selectively (see `content_blocks.data`) for the genuinely flexible parts of the model, giving the best of both worlds.

### 11.2 Entity Relationship Diagram

```
┌───────────┐        ┌──────────────────┐        ┌───────────┐
│  admins   │        │     projects      │        │  media    │
├───────────┤        ├──────────────────┤        ├───────────┤
│ id (PK)   │◄──────┐│ id (PK)          │┌──────►│ id (PK)   │
│ email     │       ││ title            ││        │ url       │
│ password  │       ││ slug (unique)    ││        │ mime_type │
│ role      │       ││ excerpt          ││        │ width/hgt │
└─────┬─────┘       │└──────────────────┘│        └─────┬─────┘
      │       created_by       │  featured_image_id──────┘
      │              │         │
      │              │  ┌──────▼──────────┐
      │              │  │ content_blocks   │
      │              │  ├──────────────────┤
      │              │  │ id (PK)          │
      │              │  │ project_id (FK)  │
      │              │  │ type             │
      │              │  │ position         │
      │              │  │ data (JSONB)     │
      │              │  └──────────────────┘
      │              │
      │        ┌──────▼───────┐   ┌──────────────┐   ┌──────────┐
      │        │project_categories│─►│  categories  │   │   tags   │◄─┐
      │        └──────────────┘   └──────────────┘   └──────────┘  │
      │                                                              │
      │        ┌──────────────┐                                     │
      │        │ project_tags  │─────────────────────────────────────┘
      │        └──────────────┘
      │
      │        ┌──────────────┐        ┌────────────────────┐
      │        │ share_links   │───────►│ share_link_views     │
      │        ├──────────────┤        └────────────────────┘
      └───────►│ created_by   │
               │ project_id    │
               │ token_hash    │
               │ expires_at    │
               └──────────────┘

┌────────────────┐   ┌───────────────┐   ┌──────────┐   ┌──────────┐
│ project_views   │   │ analytics_    │   │ settings │   │ contacts │
│ (per-project     │   │ events (link  │   │ (k/v)    │   │ (form    │
│  pageviews)      │   │ clicks, dl's) │   │          │   │ submits) │
└────────────────┘   └───────────────┘   └──────────┘   └──────────┘
```

### 11.3 Table Definitions

**`admins`**

| Column                    | Type                           | Notes                                                 |
| ------------------------- | ------------------------------ | ----------------------------------------------------- |
| id                        | uuid, PK                       |                                                       |
| name                      | text                           |                                                       |
| email                     | citext, unique, not null       |                                                       |
| password\_hash            | text, not null                 | Argon2id                                              |
| role                      | enum('owner','editor')         | Exactly one `owner` row enforced at application level |
| avatar\_url               | text, nullable                 |                                                       |
| is\_active                | boolean, default true          | Deactivation instead of hard delete                   |
| invited\_by               | uuid, FK → admins.id, nullable | Null for the original Owner                           |
| last\_login\_at           | timestamptz, nullable          |                                                       |
| created\_at / updated\_at | timestamptz                    |                                                       |

**`refresh_tokens`**

| Column      | Type                  | Notes                                            |
| ----------- | --------------------- | ------------------------------------------------ |
| id          | uuid, PK              |                                                  |
| admin\_id   | uuid, FK → admins.id  |                                                  |
| token\_hash | text, unique          | SHA-256 of the raw token; raw token never stored |
| user\_agent | text                  |                                                  |
| ip\_hash    | text                  | Hashed, not raw IP (privacy)                     |
| expires\_at | timestamptz           |                                                  |
| revoked\_at | timestamptz, nullable | Set on logout / rotation                         |
| created\_at | timestamptz           |                                                  |

**`projects`**

| Column                      | Type                                                           | Notes                                                                |
| --------------------------- | -------------------------------------------------------------- | -------------------------------------------------------------------- |
| id                          | uuid, PK                                                       |                                                                      |
| title                       | text, not null                                                 |                                                                      |
| slug                        | text, unique, not null                                         | URL-safe, auto-generated from title, editable                        |
| excerpt                     | text                                                           | Short card/summary description                                       |
| featured\_image\_id         | uuid, FK → media.id, nullable                                  |                                                                      |
| status                      | enum('draft','published','hidden','archived'), default 'draft' | See A3, §1.5                                                         |
| is\_featured                | boolean, default false                                         | Independent of status                                                |
| is\_private                 | boolean, default false                                         | Requires Share Link even if status is not draft                      |
| project\_url                | text, nullable                                                 | Live site link                                                       |
| github\_url                 | text, nullable                                                 |                                                                      |
| client                      | text, nullable                                                 |                                                                      |
| project\_type               | text, nullable                                                 | e.g., "Freelance," "Personal," "Agency"                              |
| technologies                | text\[]                                                        | Simple tag array for tech badges (denormalized by design — see 11.5) |
| color\_palette              | jsonb, nullable                                                | Array of hex codes                                                   |
| fonts\_used                 | text\[], nullable                                              |                                                                      |
| reading\_time\_minutes      | int, nullable                                                  | Auto-calculated, manually overridable                                |
| estimated\_completion\_date | date, nullable                                                 |                                                                      |
| publish\_date               | timestamptz, nullable                                          | Set on publish; supports scheduled publishing (§22)                  |
| seo\_title                  | text, nullable                                                 |                                                                      |
| seo\_description            | text, nullable                                                 |                                                                      |
| og\_image\_id               | uuid, FK → media.id, nullable                                  |                                                                      |
| is\_indexed                 | boolean, default true                                          | Maps to `noindex` meta tag                                           |
| in\_sitemap                 | boolean, default true                                          |                                                                      |
| view\_count                 | int, default 0                                                 | Denormalized counter, updated via trigger/service for fast reads     |
| like\_count                 | int, default 0                                                 |                                                                      |
| created\_by                 | uuid, FK → admins.id                                           |                                                                      |
| created\_at / updated\_at   | timestamptz                                                    |                                                                      |

**`content_blocks`**

| Column                    | Type                                                                                                                            | Notes                                               |
| ------------------------- | ------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------- |
| id                        | uuid, PK                                                                                                                        |                                                     |
| project\_id               | uuid, FK → projects.id, on delete cascade                                                                                       |                                                     |
| type                      | enum('title','heading','paragraph','image','gallery','video','embed','code','quote','divider','button','spacer','custom\_html') |                                                     |
| position                  | int, not null                                                                                                                   | Order within the project; re-sequenced on drag/drop |
| data                      | jsonb, not null                                                                                                                 | Shape varies per `type` (see 11.4)                  |
| created\_at / updated\_at | timestamptz                                                                                                                     |                                                     |

*Index:* `(project_id, position)` for fast ordered retrieval.

**`categories`** — `id (PK)`, `name`, `slug (unique)`, `description`
**`tags`** — `id (PK)`, `name`, `slug (unique)`
**`project_categories`** — `project_id (FK)`, `category_id (FK)`, composite PK
**`project_tags`** — `project_id (FK)`, `tag_id (FK)`, composite PK

**`media`**

| Column             | Type                 | Notes                           |
| ------------------ | -------------------- | ------------------------------- |
| id                 | uuid, PK             |                                 |
| storage\_key       | text, not null       | Object storage key/path         |
| url                | text, not null       | Public CDN URL                  |
| thumbnail\_url     | text, nullable       | Auto-generated for images/video |
| original\_filename | text                 |                                 |
| mime\_type         | text                 |                                 |
| size\_bytes        | bigint               |                                 |
| width / height     | int, nullable        | For images/video                |
| alt\_text          | text, nullable       | Accessibility + SEO             |
| uploaded\_by       | uuid, FK → admins.id |                                 |
| created\_at        | timestamptz          |                                 |

**`project_attachments`** (downloads/attachments distinct from inline content images)

| Column      | Type                   | Notes                  |
| ----------- | ---------------------- | ---------------------- |
| project\_id | uuid, FK → projects.id |                        |
| media\_id   | uuid, FK → media.id    |                        |
| label       | text                   | e.g., "Case Study PDF" |
| sort\_order | int                    |                        |

**`project_views`**

| Column      | Type                   | Notes                                                |
| ----------- | ---------------------- | ---------------------------------------------------- |
| id          | uuid, PK               |                                                      |
| project\_id | uuid, FK → projects.id |                                                      |
| session\_id | text                   | Client-generated, not PII                            |
| ip\_hash    | text                   | Hashed, salted; never store raw IP                   |
| user\_agent | text                   |                                                      |
| referrer    | text, nullable         |                                                      |
| country     | text, nullable         | Derived from edge geolocation, not IP lookup service |
| viewed\_at  | timestamptz            |                                                      |

*Index:* `(project_id, viewed_at)` for time-series aggregation.

**`share_links`**

| Column             | Type                   | Notes                                                    |
| ------------------ | ---------------------- | -------------------------------------------------------- |
| id                 | uuid, PK               |                                                          |
| project\_id        | uuid, FK → projects.id |                                                          |
| token\_hash        | text, unique, not null | SHA-256 of the token; raw token shown once, never stored |
| created\_by        | uuid, FK → admins.id   |                                                          |
| expires\_at        | timestamptz, nullable  | Null = never expires                                     |
| is\_disabled       | boolean, default false | Manual kill switch, distinct from expiry                 |
| last\_accessed\_at | timestamptz, nullable  |                                                          |
| created\_at        | timestamptz            |                                                          |

**`share_link_views`** — `id (PK)`, `share_link_id (FK)`, `viewed_at`, `ip_hash`, `user_agent`

**`analytics_events`** (generic: link clicks, downloads, outbound clicks)

| Column      | Type                                             | Notes                                     |
| ----------- | ------------------------------------------------ | ----------------------------------------- |
| id          | uuid, PK                                         |                                           |
| event\_type | enum('link\_click','download','outbound\_click') |                                           |
| project\_id | uuid, FK → projects.id, nullable                 |                                           |
| metadata    | jsonb                                            | e.g., `{"url": "...", "label": "GitHub"}` |
| created\_at | timestamptz                                      |                                           |

**`settings`** — `id (PK)`, `key (unique)`, `value (jsonb)`, `updated_at` — flexible key/value store for site title, tagline, social links, resume media reference, availability status, default SEO fallback, contact email routing, etc.

**`contacts`**

| Column      | Type                   | Notes                                           |
| ----------- | ---------------------- | ----------------------------------------------- |
| id          | uuid, PK               |                                                 |
| name        | text                   |                                                 |
| email       | text                   |                                                 |
| subject     | text, nullable         |                                                 |
| message     | text                   |                                                 |
| is\_read    | boolean, default false |                                                 |
| ip\_hash    | text                   | Spam/abuse investigation without storing raw IP |
| created\_at | timestamptz            |                                                 |

### 11.4 `content_blocks.data` Shape by Type (JSONB)

| Block Type    | Example `data` shape                                                                       |
| ------------- | ------------------------------------------------------------------------------------------ |
| `title`       | `{ "text": "Project Name" }`                                                               |
| `heading`     | `{ "text": "...", "level": 2 }`                                                            |
| `paragraph`   | `{ "html": "<p>Rich text...</p>" }`                                                        |
| `image`       | `{ "media_id": "...", "caption": "...", "alt": "..." }`                                    |
| `gallery`     | `{ "media_ids": ["...", "..."], "layout": "grid\|carousel" }`                              |
| `video`       | `{ "source": "upload\|youtube\|vimeo", "url_or_media_id": "..." }`                         |
| `embed`       | `{ "provider": "figma\|codepen\|generic", "url": "..." }` (allowlisted providers, see §21) |
| `code`        | `{ "language": "typescript", "code": "..." }`                                              |
| `quote`       | `{ "text": "...", "attribution": "..." }`                                                  |
| `divider`     | `{ "style": "solid\|dashed" }`                                                             |
| `button`      | `{ "label": "...", "url": "...", "style": "primary\|secondary" }`                          |
| `spacer`      | `{ "height_px": 48 }`                                                                      |
| `custom_html` | `{ "html": "..." }` (sanitized server-side on write **and** read, see §21)                 |

### 11.5 Normalization Notes

- `projects.technologies` is intentionally a denormalized `text[]` rather than a join table: tech-stack badges are display-only tags with no independent metadata (no icon, no description, no filtering-by-technology requirement beyond simple text match), so a join table would add complexity without benefit. `categories` and `tags`, by contrast, **are** independently manageable, filterable entities — hence real join tables.
- `view_count`/`like_count` on `projects` are denormalized counters, updated transactionally alongside inserts into `project_views`, to avoid a `COUNT(*)` aggregation on every project list render.

### 11.6 Key Indexes

```sql
CREATE UNIQUE INDEX idx_projects_slug ON projects(slug);
CREATE INDEX idx_projects_status ON projects(status);
CREATE INDEX idx_content_blocks_project_position ON content_blocks(project_id, position);
CREATE INDEX idx_project_views_project_time ON project_views(project_id, viewed_at);
CREATE UNIQUE INDEX idx_share_links_token_hash ON share_links(token_hash);
CREATE INDEX idx_share_links_project ON share_links(project_id);
CREATE INDEX idx_contacts_is_read ON contacts(is_read);
```

---

## 12. API Architecture

### 12.1 Design Principles

- **RESTful, resource-oriented**, versioned under `/api/v1/`.
- JSON request/response bodies; standard HTTP status codes (200/201/204/400/401/403/404/409/422/429/500).
- Public read endpoints (projects, categories) require no auth; every mutating endpoint requires a valid access token; Owner-only endpoints additionally check `role`.
- Pagination via `?page=&limit=` (default `limit=12` to match §17's 12-per-page requirement), returning `{ data, meta: { page, limit, total, totalPages } }`.
- Consistent error shape as defined in §10.5.

### 12.2 Authentication Endpoints

| Method | Endpoint                             | Auth           | Description                                                                  |
| ------ | ------------------------------------ | -------------- | ---------------------------------------------------------------------------- |
| POST   | `/api/v1/auth/login`                 | none           | Email + password → access + refresh token                                    |
| POST   | `/api/v1/auth/refresh`               | refresh cookie | Rotates refresh token, issues new access token                               |
| POST   | `/api/v1/auth/logout`                | access         | Revokes current refresh token                                                |
| POST   | `/api/v1/auth/invite`                | Owner          | Sends an invite link to a new Editor's email                                 |
| POST   | `/api/v1/auth/accept-invite/:token`  | invite token   | Sets password, activates the invited account                                 |
| POST   | `/api/v1/auth/forgot-password`       | none           | Sends reset email if the address exists (no account enumeration in response) |
| POST   | `/api/v1/auth/reset-password/:token` | reset token    | Sets a new password                                                          |
| GET    | `/api/v1/auth/me`                    | access         | Returns current admin profile + role                                         |

### 12.3 Project Endpoints

| Method | Endpoint                               | Auth  | Description                                                                 |
| ------ | -------------------------------------- | ----- | --------------------------------------------------------------------------- |
| GET    | `/api/v1/projects`                     | none  | Published/featured projects; supports `?search=&category=&tag=&sort=&page=` |
| GET    | `/api/v1/projects/:slug`               | none  | Single published project + blocks; 404 if not published                     |
| GET    | `/api/v1/projects/:slug/related`       | none  | Related projects (shared category/tags)                                     |
| GET    | `/api/v1/admin/projects`               | admin | All projects regardless of status, with status filter                       |
| POST   | `/api/v1/admin/projects`               | admin | Create project (metadata only; status defaults to `draft`)                  |
| GET    | `/api/v1/admin/projects/:id`           | admin | Full project detail for editing                                             |
| PATCH  | `/api/v1/admin/projects/:id`           | admin | Update metadata/settings                                                    |
| DELETE | `/api/v1/admin/projects/:id`           | admin | Hard delete (with confirmation on the client)                               |
| POST   | `/api/v1/admin/projects/:id/duplicate` | admin | Clone project + blocks as a new draft                                       |
| PATCH  | `/api/v1/admin/projects/:id/status`    | admin | Transition draft/published/hidden/archived                                  |
| GET    | `/api/v1/admin/projects/:id/stats`     | admin | Views, unique visitors, link clicks for this project                        |

### 12.4 Content Block Endpoints

| Method | Endpoint                                    | Auth  | Description                                               |
| ------ | ------------------------------------------- | ----- | --------------------------------------------------------- |
| GET    | `/api/v1/admin/projects/:id/blocks`         | admin | Ordered list of blocks                                    |
| POST   | `/api/v1/admin/projects/:id/blocks`         | admin | Add a block at a position                                 |
| PATCH  | `/api/v1/admin/blocks/:id`                  | admin | Update a block's `data`                                   |
| DELETE | `/api/v1/admin/blocks/:id`                  | admin | Remove a block                                            |
| POST   | `/api/v1/admin/blocks/:id/duplicate`        | admin | Duplicate a block, inserted after the original            |
| PATCH  | `/api/v1/admin/projects/:id/blocks/reorder` | admin | Body: ordered array of block IDs; re-sequences `position` |

### 12.5 Media Endpoints

| Method | Endpoint                     | Auth  | Description                                                    |
| ------ | ---------------------------- | ----- | -------------------------------------------------------------- |
| POST   | `/api/v1/admin/media/upload` | admin | Multipart upload; validates MIME/size, generates thumbnail     |
| GET    | `/api/v1/admin/media`        | admin | Paginated media library, filterable by type                    |
| PATCH  | `/api/v1/admin/media/:id`    | admin | Update alt text/label                                          |
| DELETE | `/api/v1/admin/media/:id`    | admin | Delete (blocked if referenced by a block, with a force option) |

### 12.6 Taxonomy, Search & Analytics Endpoints

| Method            | Endpoint                               | Auth               | Description                                       |
| ----------------- | -------------------------------------- | ------------------ | ------------------------------------------------- |
| GET               | `/api/v1/categories`                   | none               | List categories with project counts               |
| GET               | `/api/v1/tags`                         | none               | List tags with project counts                     |
| POST/PATCH/DELETE | `/api/v1/admin/categories(/:id)`       | admin              | Manage categories                                 |
| POST/PATCH/DELETE | `/api/v1/admin/tags(/:id)`             | admin              | Manage tags                                       |
| GET               | `/api/v1/search?q=`                    | none               | Full-text search across title/excerpt/tech/client |
| POST              | `/api/v1/analytics/track`              | none, rate-limited | Records a project pageview (called client-side)   |
| POST              | `/api/v1/analytics/event`              | none, rate-limited | Records a link-click/download event               |
| GET               | `/api/v1/admin/analytics/overview`     | admin              | Site-wide totals + trend chart data               |
| GET               | `/api/v1/admin/analytics/projects/:id` | admin              | Per-project breakdown                             |

### 12.7 Share Link Endpoints

| Method | Endpoint                                  | Auth  | Description                                                |
| ------ | ----------------------------------------- | ----- | ---------------------------------------------------------- |
| POST   | `/api/v1/admin/projects/:id/share-links`  | admin | Create link; body includes expiry rule                     |
| GET    | `/api/v1/admin/projects/:id/share-links`  | admin | List links for a project                                   |
| PATCH  | `/api/v1/admin/share-links/:id`           | admin | Disable / re-enable / regenerate                           |
| DELETE | `/api/v1/admin/share-links/:id`           | admin | Permanently delete                                         |
| GET    | `/api/v1/admin/share-links/:id/analytics` | admin | Views, unique visitors, last accessed                      |
| GET    | `/api/v1/shared/:token`                   | token | Public resolver: validates token, returns project if valid |

### 12.8 Settings & Contact Endpoints

| Method | Endpoint                          | Auth                          | Description                    |
| ------ | --------------------------------- | ----------------------------- | ------------------------------ |
| GET    | `/api/v1/admin/settings`          | admin                         | All site settings              |
| PATCH  | `/api/v1/admin/settings`          | admin                         | Update one or more settings    |
| POST   | `/api/v1/contact`                 | none, rate-limited + honeypot | Public contact form submission |
| GET    | `/api/v1/admin/contacts`          | admin                         | Paginated inbox                |
| PATCH  | `/api/v1/admin/contacts/:id/read` | admin                         | Mark read/unread               |
| DELETE | `/api/v1/admin/contacts/:id`      | admin                         | Delete submission              |

### 12.9 Example — Create Project

**Request**

```http
POST /api/v1/admin/projects
Authorization: Bearer <access_token>
Content-Type: application/json

{
  "title": "Riverside Banking App Redesign",
  "excerpt": "A mobile-first redesign that cut support tickets by 30%.",
  "client": "Riverside Bank",
  "projectType": "Freelance",
  "technologies": ["Figma", "React Native", "TypeScript"],
  "categoryIds": ["c_ux"],
  "tagIds": ["t_fintech", "t_mobile"]
}
```

**Response** **`201`**

```json
{
  "data": {
    "id": "p_8f2a...",
    "slug": "riverside-banking-app-redesign",
    "status": "draft",
    "createdAt": "2026-07-05T10:00:00Z"
  }
}
```

### 12.10 Example — Error Response (Validation)

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "One or more fields are invalid.",
    "details": [
      { "field": "title", "message": "Title is required." }
    ]
  }
}
```

---

## 13. Authentication Flow

### 13.1 Strategy

**JWT access token (short-lived, 15 min) + rotating refresh token (long-lived, 30 days, httpOnly + Secure + SameSite=Strict cookie).** The access token is kept in memory on the client (never `localStorage`, to reduce XSS exfiltration risk) and attached as a `Bearer` header; the refresh token never touches JavaScript.

### 13.2 Why Not Public Admin Sign-Up (revisiting A2)

The source brief lists "Admin Sign Up" as a feature. This PRD implements it as **invite-only registration**, not an open, public `/register` form, because:

1. This is a single-owner (or small-team) portfolio, not a multi-tenant product — there is no legitimate scenario where a stranger should be able to create an admin account.
2. An open registration endpoint on an admin panel is a well-known, high-severity attack surface (automated account creation, credential-stuffing setup, brand impersonation).
3. The "sign up" need is still fully met — just gated: the **first** Owner account is created via a one-time CLI/setup-script step at deployment time (reads credentials from environment variables or an interactive prompt, disabled after first run); any **additional** Editor accounts are created only when an existing Owner sends an invite (§12.2), which the invitee redeems to set their own password.

### 13.3 Login Sequence

```
Client                          API                         DB / Redis
  │──POST /auth/login──────────►│
  │  {email, password}           │──verify email exists──────►│
  │                              │◄──admin row─────────────────│
  │                              │──argon2.verify(password)────│
  │                              │──check rate-limit bucket───►│ (Redis)
  │                              │──sign access JWT (15m)──────│
  │                              │──generate refresh token,────│
  │                              │  store SHA-256 hash─────────►│
  │◄──access token (body) +──────│
  │   refresh token (httpOnly    │
  │   Secure cookie)              │
```

### 13.4 Token Refresh & Rotation

```
Client                          API                         DB
  │──POST /auth/refresh─────────►│
  │  (cookie: refresh_token)     │──hash cookie value──────────►│
  │                              │◄──match found, not expired,──│
  │                              │   not revoked                 │
  │                              │──revoke old token────────────►│
  │                              │──issue NEW refresh token──────►│
  │                              │──sign new access token         │
  │◄──new access token + new─────│
  │   refresh cookie              │
```

Rotation on every refresh means a stolen, already-used refresh token becomes immediately detectable (reuse of a revoked token triggers full session invalidation for that admin as an anomaly signal).

### 13.5 Password Reset Flow

```
[Forgot Password] ──email──► [POST /auth/forgot-password]
                                     │
                     Always return 200 (no account enumeration)
                                     │
                     If account exists: generate single-use,
                     time-boxed (1hr) reset token, email via Resend
                                     │
[User clicks emailed link] ──► [Reset Password form] ──► [POST /auth/reset-password/:token]
                                     │
                     Validate token, hash+store new password,
                     invalidate ALL existing refresh tokens for that admin
```

### 13.6 Share Link "Authentication" (Non-JWT)

Share Links deliberately use a **separate, simpler mechanism** rather than JWTs, since the recipient has no account:

1. On creation, generate a cryptographically random token (`crypto.randomBytes(32)`, base62-encoded for a clean URL).
2. Store only `SHA-256(token)` in `share_links.token_hash` — the raw token is shown to the Owner exactly once and is not retrievable again (matching how the "Regenerate Link" feature must fully invalidate the old one).
3. On `/shared/:token` access, hash the incoming token and look up by hash (constant-time comparison), check `expires_at` and `is_disabled`, then serve the project read-only with `noindex` and no navigation into the rest of the admin/public site.
4. Every access is logged to `share_link_views` for the Owner's analytics view.

### 13.7 Session/Account Security Summary

| Control                              | Implementation                                                                                                                                  |
| ------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Password hashing                     | Argon2id (memory-hard, resistant to GPU cracking — preferred over bcrypt for new systems)                                                       |
| Brute-force protection               | Rate limit + exponential backoff on `/auth/login`, generic "invalid credentials" message (no "email not found" vs "wrong password" distinction) |
| Session fixation / hijack mitigation | Refresh token rotation + reuse detection (§13.4)                                                                                                |
| Idle/absolute expiry                 | Access token 15 min; refresh token 30 days absolute, sliding on use                                                                             |
| Transport                            | HTTPS-only; cookies marked `Secure`, `HttpOnly`, `SameSite=Strict`                                                                              |

---

## 14. Admin Dashboard

### 14.1 Layout

Persistent left sidebar (collapsible) + top bar + main content area — a standard, keyboard-friendly SaaS dashboard layout, chosen because the Owner is a frequent, trusted power user (§2.3).

```
┌─────────────────────────────────────────────────────────────┐
│  ☰  Portfolio CMS                          🔍 Search  👤 Maya │  ← Top bar
├───────────┬───────────────────────────────────────────────────┤
│ Dashboard │                                                    │
│ Projects  │              MAIN CONTENT AREA                    │
│ Media     │                                                    │
│ Analytics │                                                    │
│ Contacts  │                                                    │
│ Settings  │                                                    │
│           │                                                    │
│ ───────── │                                                    │
│ + Add     │                                                    │
│  Project  │                                                    │
└───────────┴───────────────────────────────────────────────────┘
```

### 14.2 Dashboard Home Widgets

| Widget            | Content                                                                          |
| ----------------- | -------------------------------------------------------------------------------- |
| Stat cards        | Total projects, total views (30d), storage used / quota, unread contact messages |
| Views trend chart | Line chart, last 30/90 days, site-wide                                           |
| Recent Projects   | Last 5 edited, with quick edit/view links                                        |
| Draft Projects    | Count + list, one-click resume editing                                           |
| Top Projects      | Ranked by views this period                                                      |
| Quick Actions     | "Add Project," "Upload Media," "View Site"                                       |

### 14.3 Project List (Admin) Features

- Tabs/filter chips: **All / Draft / Published / Hidden / Archived**
- Search-as-you-type (title, client, tag)
- Sort: Newest, Oldest, Most Viewed, Alphabetical
- Per-row actions: **Edit, Duplicate, Share, View Live, Delete** (delete requires confirmation modal)
- Bulk selection for multi-delete / multi-status-change (future-flagged as nice-to-have if time allows in MVP; see §29)
- Each row shows: thumbnail, title, status badge, category, view count, last updated

### 14.4 Project Statistics & Storage Usage

- Per-project stats surfaced both inline (list view, compact) and in a dedicated `/admin/projects/:id/analytics` view (views over time, referrers, link clicks).
- **Storage Usage** widget: aggregate media size vs. plan/bucket quota, with a breakdown by type (images/video/documents) and a "largest files" list to help the Owner manage space.

### 14.5 Media Library Entry Point

Grid view of all uploaded media (see full spec in §16.6), reachable both as its own `/admin/media` screen and as a picker modal from within the Content Builder.

### 14.6 Settings Entry Point

Links out to `/admin/settings` (site-wide SEO defaults, social links, resume file, availability status) and, Owner-only, `/admin/settings/admins` (manage Editor accounts) — detailed field lists in §15.5 and §18.

---

## 15. Project Management Module

### 15.1 Project Editor — Full Field Specification

| Field                     | Type                                     | Required      | Notes                                                              |
| ------------------------- | ---------------------------------------- | ------------- | ------------------------------------------------------------------ |
| Title                     | text                                     | ✅             |                                                                    |
| Slug                      | text                                     | ✅             | Auto-generated from title, editable, live-uniqueness check         |
| Excerpt                   | textarea (≤200 chars)                    | ✅             | Used on cards and in meta description fallback                     |
| Featured Image            | media picker                             | ✅ for publish | Required to publish, optional for draft                            |
| Custom Thumbnail          | media picker                             | optional      | Overrides Featured Image on grid cards only, if set                |
| Categories                | multi-select                             | recommended   | From managed taxonomy                                              |
| Tags                      | multi-select, creatable                  | optional      |                                                                    |
| Status                    | select (draft/published/hidden/archived) | ✅             | Default `draft`                                                    |
| Publish Date              | datetime                                 | optional      | Supports backdating or future scheduling (§22)                     |
| Project URL               | url                                      | optional      | Live external link                                                 |
| GitHub URL                | url                                      | optional      |                                                                    |
| SEO Title                 | text                                     | optional      | Falls back to Title                                                |
| SEO Description           | textarea                                 | optional      | Falls back to Excerpt                                              |
| Open Graph Image          | media picker                             | optional      | Falls back to Featured Image                                       |
| Reading Time              | number (minutes)                         | auto          | Calculated from block word count at \~200wpm; manually overridable |
| Estimated Completion Date | date                                     | optional      | Displayed on detail page timeline                                  |
| Client                    | text                                     | optional      |                                                                    |
| Project Type              | text/select                              | optional      | e.g., Freelance / Personal / Agency / Open Source                  |
| Technologies Used         | tag input                                | optional      | Powers tech badges + tech filter                                   |
| Color Palette             | color swatches (add hex)                 | optional      | Displayed as a small palette strip on detail page                  |
| Fonts Used                | tag input                                | optional      |                                                                    |

### 15.2 Slug Rules

- Auto-derived: lowercase, non-alphanumeric → hyphen, collapse repeated hyphens, trim leading/trailing hyphens.
- Editable at any time pre-publish; **locked with a warning** post-publish (changing it breaks existing external links/SEO), with an explicit "I understand this may break existing links" override.
- Uniqueness enforced both client-side (debounced availability check) and with a DB unique constraint as the source of truth.

### 15.3 Status Lifecycle

```
        create
          │
          ▼
      ┌───────┐   publish   ┌───────────┐
      │ Draft │────────────►│ Published │
      └───┬───┘              └─────┬─────┘
          │                        │
          │ hide                  │ hide
          ▼                        ▼
      ┌────────┐             ┌────────┐
      │ Hidden │◄────────────┤ Hidden │
      └───┬────┘   republish └────────┘
          │
          │ archive
          ▼
      ┌──────────┐
      │ Archived │  (excluded everywhere except admin project list)
      └──────────┘
```

`is_featured` and `is_private` toggle independently at any point in this lifecycle (§1.5, A3).

### 15.4 Project Settings Panel

| Group      | Fields                                                                                                               |
| ---------- | -------------------------------------------------------------------------------------------------------------------- |
| Visibility | Status, Featured toggle, Private toggle (requires Share Link to view)                                                |
| SEO        | Meta Title, Meta Description, OG Image, Canonical URL (auto, overridable), Indexing toggle, Sitemap inclusion toggle |

### 15.5 Shareable Link Feature — Full Specification

**Purpose:** let the Owner show a Draft/Hidden/Private project to a specific external person without any public exposure (§2.3).

**Admin capabilities:**

| Action          | Behavior                                                                                                                |
| --------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Create link     | Choose expiry: **N hours / N days / N months / Never**; system generates the link (§13.6)                               |
| Copy Link       | One-click clipboard copy of the full `/shared/:token` URL                                                               |
| Disable Link    | Immediately invalidates access without deleting the record (kept for analytics history)                                 |
| Regenerate Link | Invalidates the old token and issues a brand-new one under the same record's history — old URL becomes permanently dead |
| Manual Delete   | Fully removes the link and its access; a new link would be a fresh token if needed later                                |
| View Analytics  | Views, unique visitors (by session/IP-hash), created date, expiry date, last accessed                                   |

**Guarantees:**

- A disabled, deleted, or expired link returns a generic **404** — it must never reveal that a project ever existed at that URL.
- Share Link pages are always served with `<meta name="robots" content="noindex,nofollow">` and excluded from the sitemap, regardless of the underlying project's own SEO settings.
- Multiple concurrent active links per project are allowed (e.g., one for a recruiter, one for a client), each independently trackable and revocable.

---

## 16. Content Builder

### 16.1 Concept

A Notion-style block editor scoped to project case studies: the project's body content is an **ordered list of typed blocks**, each independently editable, reorderable, and rendered by a matching frontend component on the public Project Detail page.

### 16.2 Block Types — Full Specification

| Block           | Editable Fields                          | Rendering Notes                                                                                                           |
| --------------- | ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- |
| **Title**       | Text                                     | Large display heading; typically the first block                                                                          |
| **Heading**     | Text, Level (H2–H4)                      | Also feeds an auto-generated in-page table of contents (future, §22)                                                      |
| **Paragraph**   | Rich text (bold/italic/link/inline code) | Tiptap-powered inline toolbar                                                                                             |
| **Image**       | Media picker, caption, alt text          | Responsive, lazy-loaded, click to open Lightbox                                                                           |
| **Gallery**     | Multiple media, layout (grid/carousel)   | Lightbox-enabled, swipeable on mobile                                                                                     |
| **Video**       | Upload / YouTube / Vimeo URL             | Lazy-loaded facade (thumbnail + play button) to avoid loading heavy embeds until interaction                              |
| **Embed**       | Provider + URL                           | **Allowlisted providers only** (YouTube, Vimeo, Figma, CodePen, Spotify) rendered via known-safe embed patterns — see §21 |
| **Code Block**  | Language, code text                      | Syntax highlighting via Shiki, copy-to-clipboard button                                                                   |
| **Quote**       | Text, attribution                        | Styled blockquote                                                                                                         |
| **Divider**     | Style (solid/dashed)                     | Visual section break                                                                                                      |
| **Button**      | Label, URL, style                        | CTA within the case study (e.g., "View Live Site")                                                                        |
| **Spacer**      | Height (px)                              | Manual vertical rhythm control                                                                                            |
| **Custom HTML** | Raw HTML                                 | Admin-only, sanitized on write and read (§21); rendered in an isolated container                                          |

### 16.3 Editor Interactions

| Interaction       | Behavior                                                                               |
| ----------------- | -------------------------------------------------------------------------------------- |
| Add Block         | "+" button between any two blocks opens a type picker (searchable, keyboard-navigable) |
| Drag Block        | Drag handle on hover; reorders via dnd-kit, persists via `PATCH .../blocks/reorder`    |
| Duplicate Block   | Inserts an exact copy immediately after the original                                   |
| Delete Block      | Confirmation only for blocks with substantial content (e.g., not for an empty Spacer)  |
| Collapse / Expand | Collapses a block to a single-line summary for scanning long case studies              |
| Live Editing      | Inline, WYSIWYG-ish — no separate "edit mode" per block                                |
| Live Preview      | Toggle to view the rendered public page in real time alongside/instead of the editor   |

### 16.4 Autosave, Draft/Publish, Undo/Redo

- **Autosave:** debounced \~2 seconds after the last keystroke/change, persisted as a `PATCH` to the relevant block; a subtle "Saved" / "Saving…" indicator in the toolbar.
- **Draft Save vs Publish:** autosave always writes to the same draft content regardless of project `status` — editing a **Published** project's blocks does not go live until the Owner explicitly re-confirms (a lightweight "unpublished changes" indicator with a "Publish Update" button), preventing half-typed edits from appearing on the live site mid-keystroke.
- **Undo/Redo:** client-side command stack (last \~50 actions: add/delete/reorder/edit) using standard `Ctrl/Cmd+Z` / `Ctrl/Cmd+Shift+Z`, reconciled against the server on next autosave.

### 16.5 Keyboard Shortcuts

| Shortcut                     | Action                                                        |
| ---------------------------- | ------------------------------------------------------------- |
| `Cmd/Ctrl + S`               | Force save now                                                |
| `Cmd/Ctrl + Z` / `Shift+Z`   | Undo / Redo                                                   |
| `Cmd/Ctrl + D`               | Duplicate focused block                                       |
| `Backspace` (on empty block) | Delete block, focus previous                                  |
| `/`                          | Open block-type picker at cursor (Notion-style slash command) |
| `Cmd/Ctrl + Enter`           | Toggle live preview                                           |

### 16.6 Media Management

**Supported types:** Image (JPEG/PNG/WebP/AVIF/SVG/GIF), Video (MP4/WebM upload, or YouTube/Vimeo embed by URL), PDF, Audio (MP3/WAV), generic Iframe/Custom Embed (allowlisted, §21).

| Capability           | Detail                                                                                                                                              |
| -------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| Upload               | Drag-and-drop or file picker, multi-file, progress bar per file                                                                                     |
| Compression          | Server-side via Sharp: images re-encoded to WebP with quality tuning; originals retained only if explicitly needed                                  |
| Thumbnail generation | Automatic on upload for images/video (video via extracted first-frame)                                                                              |
| Lazy loading         | All media below the fold uses native `loading="lazy"` / `next/image`                                                                                |
| SVG handling         | Sanitized on upload (strip `<script>`, event handler attributes) before storage — SVGs are executable content and a known XSS vector                |
| Library organization | Filter by type, search by filename/alt text, sort by upload date/size                                                                               |
| Storage limits       | Per-file size cap (configurable, default 25MB for video, 10MB for images) enforced both client-side (fast feedback) and server-side (authoritative) |

---

## 17. Public Portfolio

### 17.1 Home Page

| Section           | Content                                                                        | Notes                                                                                                           |
| ----------------- | ------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------- |
| Hero              | Name/brand, one-line positioning statement, primary CTA (e.g., "View My Work") | Above the fold, no layout shift; CLS-safe image sizing                                                          |
| Introduction      | Short bio, photo                                                               | Pulled from Settings, not hardcoded                                                                             |
| Skills            | Grouped skill/tag chips (e.g., Design, Frontend, Tools)                        | Sourced from Settings or aggregated from project `technologies`                                                 |
| Featured Projects | Grid of `is_featured=true` published projects (max 3–6)                        | Reuses `ProjectCard` component                                                                                  |
| Experience        | Timeline (role, company, dates, summary)                                       | Stored in Settings as structured JSON, or a lightweight `experience` table if the list is expected to grow long |
| Services          | List of offered services with short descriptions                               | Settings-driven                                                                                                 |
| Testimonials      | Optional carousel (quote, name, role, avatar)                                  | Explicitly optional per brief; ship behind a Settings toggle                                                    |
| Call to Action    | Repeated CTA before footer (e.g., "Let's work together" → Contact)             |                                                                                                                 |

**Cross-cutting requirements:** fully responsive (mobile-first), scroll-triggered entrance animations (Framer Motion, respecting `prefers-reduced-motion`), dark mode via `next-themes` (system-preference default, manual toggle persisted).

### 17.2 Project List Page

| Requirement     | Detail                                                                                                                                                              |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Layout          | Responsive CSS grid (1 col mobile → 2 tablet → 3 desktop)                                                                                                           |
| Card contents   | Featured image, title, short description, category, tags, view count, reading time                                                                                  |
| Filter          | By category, technology, year — implemented as query params for shareable/bookmarkable filtered URLs                                                                |
| Search          | Debounced text search (title, tech, category, tags, client) hitting `/api/v1/search`                                                                                |
| Sort            | Newest, Oldest, Featured                                                                                                                                            |
| Pagination      | 12 per page, page-number pagination by default                                                                                                                      |
| Infinite scroll | Optional enhancement — implemented as a progressive alternative to pagination, not a replacement (SEO-friendly paginated URLs remain the crawlable source of truth) |
| Empty state     | Friendly message when a filter/search yields no results, with a "clear filters" action                                                                              |

### 17.3 Project Detail Page

| Feature                  | Detail                                                                                                             |
| ------------------------ | ------------------------------------------------------------------------------------------------------------------ |
| Content rendering        | Ordered `content_blocks` rendered via a `BlockRenderer` that maps `type` → component                               |
| Navigation               | Previous / Next project (by publish date or category), Related Projects (shared category/tags)                     |
| Reading Time             | Displayed near the title                                                                                           |
| Timeline                 | Client, Project Type, Estimated Completion Date shown in a compact metadata sidebar/panel                          |
| Tech Stack               | Badge list from `technologies`                                                                                     |
| Downloads/Attachments    | Listed via `project_attachments`, with file type icon + size                                                       |
| Image/Video Gallery      | Lightbox-enabled, keyboard navigable (arrows, Esc)                                                                 |
| Embedded Website Preview | Iframe of `project_url` with a static-screenshot fallback if embedding is blocked by the target site's own headers |
| Code Snippets            | Syntax-highlighted, copy button                                                                                    |
| Share                    | Native Web Share API on mobile, copy-link fallback on desktop                                                      |
| SEO                      | Full meta tags + JSON-LD `CreativeWork` structured data (§19)                                                      |

### 17.4 Search & Filters — Field Coverage

| Search matches on                         | Filters available                                    |
| ----------------------------------------- | ---------------------------------------------------- |
| Title, Technology, Category, Tags, Client | Newest, Oldest, Featured, Category, Technology, Year |

---

## 18. Contact System

### 18.1 Contact Page Contents

- Contact form (Name, Email, Subject, Message)
- Direct info: Email, Phone (optional display), Social links (icon row), Location (city/region, not precise address)
- Resume download (served from Media/Settings, tracked as a `download` analytics event)
- Availability status indicator (e.g., "Open to freelance work" / "Not currently available" — a simple enum in Settings the Owner toggles)

### 18.2 Submission Flow

```
[Visitor fills form] ──► [Client-side validation (Zod)] 
       │
       ▼
[POST /api/v1/contact]
       │
       ├─ Honeypot field populated? ──► silently 200 OK, discard (no reveal to bots)
       ├─ Rate limit exceeded? ──► 429
       ▼
[Insert into contacts table]
       │
       ├─► Email notification to Owner (Resend)
       └─► Optional short autoresponder to sender ("Thanks, I'll be in touch")
       │
       ▼
[Success message to visitor]
```

### 18.3 Spam Protection

| Layer                  | Mechanism                                                                                                                                   |
| ---------------------- | ------------------------------------------------------------------------------------------------------------------------------------------- |
| Honeypot               | Hidden field bots fill in, humans never see (CSS-hidden, not `display:none` alone — some bots detect that)                                  |
| Rate limiting          | Per-IP limit on `/api/v1/contact` (e.g., 5/hour)                                                                                            |
| Server-side validation | Reject empty/malformed email, excessive length, obvious link-spam patterns                                                                  |
| Optional CAPTCHA       | Cloudflare Turnstile recommended over reCAPTCHA (privacy-friendlier, no third-party tracking cookie) if spam volume warrants it post-launch |

### 18.4 Admin-Side Handling

All submissions land in `/admin/contacts` (read/unread state, delete), satisfying the `contacts` table requirement from the brief's Database section and giving the Owner a durable record even if an email notification is missed.

---

## 19. SEO Strategy

### 19.1 Per-Page Metadata

| Element                                                    | Source                                                           |
| ---------------------------------------------------------- | ---------------------------------------------------------------- |
| `<title>`                                                  | `seo_title` → falls back to `title`                              |
| `<meta name="description">`                                | `seo_description` → falls back to `excerpt`                      |
| Open Graph tags (`og:title`, `og:description`, `og:image`) | Same fallback chain; `og_image` → `featured_image`               |
| Twitter Card                                               | `summary_large_image`, mirrors OG tags                           |
| Canonical URL                                              | Auto-generated from slug; overridable in Settings for edge cases |

### 19.2 Structured Data (JSON-LD)

- **Person** schema on Home page (name, jobTitle, sameAs social links).
- **CreativeWork** (or `SoftwareSourceCode` for dev-heavy projects) schema on each Project Detail page — name, description, image, dateCreated, creator.
- **BreadcrumbList** on Project Detail (`Home / Projects / [Project Title]`).

### 19.3 Crawling & Indexing Controls

- `/sitemap.xml` auto-generated, including only projects where `status='published' AND in_sitemap=true`.
- `/robots.txt` references the sitemap and disallows `/admin` and `/shared`.
- Per-project `is_indexed` toggle emits `<meta name="robots" content="noindex">` when off.
- Share Link pages (§15.5) are **always** `noindex,nofollow` regardless of the underlying project's settings.

### 19.4 Technical & Content SEO

- Semantic HTML (`<article>`, `<nav>`, single `<h1>` per page, logical heading order driven by block `level` values).
- Mandatory `alt` text field on Image blocks (soft-required with a UI nudge, not hard-blocking publish, to avoid the Owner getting stuck).
- Fast, pre-rendered pages (ISR) directly support ranking via Core Web Vitals (§20) — performance **is** an SEO strategy here, not a separate concern.

---

## 20. Performance Optimization

### 20.1 Core Web Vitals Targets

| Metric                          | Target  |
| ------------------------------- | ------- |
| LCP (Largest Contentful Paint)  | < 2.5s  |
| INP (Interaction to Next Paint) | < 200ms |
| CLS (Cumulative Layout Shift)   | < 0.1   |

### 20.2 Techniques

| Area                | Technique                                                                                                                                |
| ------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- |
| Images              | `next/image` with responsive `srcset`, WebP/AVIF, explicit width/height to prevent CLS, lazy loading below the fold                      |
| Rendering           | ISR for public pages; only the admin dashboard is fully client-rendered                                                                  |
| Code splitting      | Route-based automatic splitting (Next.js default); heavy admin-only libraries (dnd-kit, Tiptap) never ship in the public bundle          |
| Caching             | CDN edge caching for static assets and ISR pages; `Cache-Control` tuned per route; Redis cache for expensive aggregate analytics queries |
| Database            | Indexes per §11.6; pagination everywhere; avoid N+1 via Prisma `include`/batched queries                                                 |
| Fonts               | Self-hosted via `next/font`, subset, `font-display: swap`                                                                                |
| Bundle monitoring   | CI step tracking JS bundle size, failing the build on regressions past a set budget                                                      |
| Third-party scripts | Kept to a minimum on public pages; any analytics beyond first-party tracking is loaded `async`/deferred                                  |

---

## 21. Security

### 21.1 Overview Table

| Control                   | Implementation                                                                                                                                                                               |
| ------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Authentication            | JWT access + rotating refresh tokens (§13)                                                                                                                                                   |
| Password hashing          | Argon2id                                                                                                                                                                                     |
| Rate limiting             | Redis-backed, strictest on `/auth/*` and `/contact`, moderate elsewhere                                                                                                                      |
| CSRF protection           | `SameSite=Strict` cookies for the refresh token + custom header requirement on state-changing requests (defense in depth beyond SameSite alone)                                              |
| XSS protection            | Output encoding by default (React); explicit sanitization for the two raw-HTML paths (see 21.2); strict CSP headers                                                                          |
| SQL injection prevention  | Prisma parameterized queries exclusively; no raw string-concatenated SQL                                                                                                                     |
| Secure file upload        | MIME-type allowlist, file size caps, re-encoding of images via Sharp (strips embedded scripts/EXIF), SVG sanitization, storage outside the served-code path (object storage, not local disk) |
| Role-based access control | `authorize(role)` middleware on every Owner-only route (§10.4)                                                                                                                               |
| Session expiry            | 15-min access tokens, 30-day absolute refresh expiry, full invalidation on password reset                                                                                                    |

### 21.2 Raw-HTML Input Surfaces (Custom HTML & Embed Blocks)

These are the two places the system intentionally accepts markup, and therefore the two places that need explicit, named mitigation:

| Surface               | Risk                                                                                                                                    | Mitigation                                                                                                                                                                                                                                                                                                      |
| --------------------- | --------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Custom HTML block** | Stored XSS if malicious markup is saved and later rendered to any viewer (including the Owner's own browser, or a Share Link recipient) | Sanitize server-side on write with an allowlist-based sanitizer (e.g., DOMPurify via `jsdom`), stripping `<script>`, inline event handlers, `javascript:` URLs; sanitize **again** on read as defense-in-depth; render inside a scoped container, never `dangerouslySetInnerHTML` without the sanitization pass |
| **Embed block**       | Arbitrary iframe `src` could load phishing content or track visitors invisibly                                                          | Restrict to an **allowlist of known providers** (YouTube, Vimeo, Figma, CodePen, Spotify) with provider-specific URL validation and a fixed, safe `iframe sandbox` attribute set — no free-form iframe HTML accepted                                                                                            |

This applies even though only the authenticated Owner/Editor can author these blocks (§1.5, A6) — the mitigation protects against a compromised admin account, a copy-pasted malicious snippet, or a future contributor with less security awareness, at negligible implementation cost.

### 21.3 HTTP Security Headers

```
Strict-Transport-Security: max-age=63072000; includeSubDomains; preload
Content-Security-Policy: default-src 'self'; img-src 'self' <cdn-domain> data:; 
                         script-src 'self'; frame-src <allowlisted embed domains>;
                         object-src 'none'
X-Content-Type-Options: nosniff
X-Frame-Options: DENY   (except the /shared/:token route's own framing needs, if any)
Referrer-Policy: strict-origin-when-cross-origin
```

### 21.4 Additional Production Hardening

- **CORS:** API only accepts requests from the known frontend origin(s); no wildcard `*` in production.
- **Secrets management:** all credentials via environment variables / a secrets manager; never committed to source control.
- **Dependency scanning:** automated (Dependabot/`npm audit`) in CI.
- **Audit logging:** admin-mutating actions (publish, delete, share-link creation, settings changes) logged with actor + timestamp (schema-ready now, full UI in §22 future features).
- **Backups:** automated daily PostgreSQL backups with tested restore procedure (see §24 roadmap).
- **Least privilege:** the database user the API connects as has no superuser/DDL privileges in production; migrations run under a separate, more privileged role during deploys only.

---

## 22. Future Features

Fifty-eight forward-looking features, organized by theme, that the architecture in this document intentionally does not preclude. None are required for MVP (see §29).

### 22.1 Content & Editing

1. AI-assisted project writing (expand bullet notes into full case-study prose)
2. AI-generated image alt-text suggestions
3. AI-generated SEO title/description suggestions
4. Version history per project
5. Revision comparison / diff view between versions
6. Real-time collaborative editing (multiple admins in one project simultaneously)
7. Content block templates / reusable snippets library
8. Full project templates (start a new case study from a saved layout)
9. Scheduled publishing (publish automatically at a future date/time)
10. Markdown paste-to-blocks conversion
11. Bulk edit / batch status changes across multiple projects
12. Content locking indicator when another admin is editing
13. Grammar/spell-check integration
14. Multi-language content per project (i18n at the content level)
15. Import from Figma/Notion/Behance

### 22.2 Collaboration & Clients

1. Client portal (clients log into a scoped view of their own project(s))
2. Password-protected projects (a project-level password, distinct from Share Links)
3. Internal comments/notes on a project (admin-only)
4. Public comments on published projects (with moderation queue)
5. Reactions (lightweight emoji feedback) on projects
6. Approval workflow (Draft → In Review → Approved → Published)
7. Guest reviewer links (like Share Links, but allowing threaded feedback)

### 22.3 Engagement & Discovery

1. Visitor bookmarks/favorites (session-based, no account required)
2. Optional visitor accounts for cross-device saved bookmarks
3. Newsletter signup + new-project announcement emails
4. AI-based related-project recommendations
5. Project collections/series (curated groupings, e.g. "Case Studies," "Side Projects")
6. Tag-specific RSS feeds

### 22.4 Analytics & Insights

1. Privacy-friendly session heatmaps / scroll-depth tracking
2. A/B testing for hero section or featured project selection
3. Contact-form conversion attribution (which project referred the lead)
4. Traffic source / referrer breakdown dashboard
5. Exportable analytics reports (CSV/PDF)

### 22.5 Customization & Branding

1. Owner-facing theme customization (color scheme, font pairing, layout density)
2. Custom domain support per Share Link
3. White-label mode (rebrand for reuse by other creatives on the same codebase)
4. Custom CSS injection for advanced users
5. Multiple switchable site themes without re-authoring content

### 22.6 Platform & Extensibility

1. Public read API with API keys for third-party integrations
2. Webhook integrations (notify external systems on publish/update)
3. Plugin architecture for custom block types
4. Zapier / Make.com integration
5. Headless mode (consume the CMS as a pure backend with a custom frontend)

### 22.7 Data & Reliability

1. One-click backup and restore from the admin panel
2. Full data export/import (JSON/ZIP) for migrating instances
3. Two-factor authentication (2FA/TOTP) for admin login
4. Full activity/audit log UI (schema already supports this, §21.4)
5. Trash / recycle bin with recovery window instead of hard delete

### 22.8 Mobile & Offline

1. Progressive Web App (installable, offline-capable admin dashboard)
2. Native mobile companion app (iOS/Android) for on-the-go project management
3. Offline editing with sync-on-reconnect
4. Desktop app wrapper (Electron/Tauri) for a native editing feel

### 22.9 Monetization (Optional, Owner-Enabled)

1. Paid/premium projects gated behind Stripe checkout
2. Tip jar / "Buy me a coffee" integration
3. Freelance inquiry → invoice pipeline integration

### 22.10 Accessibility & Intelligence

1. Built-in accessibility checker per project (WCAG 2.2 AA)
2. Screen-reader-optimized reading mode toggle
3. AI chatbot trained on portfolio content to answer visitor questions

---

## 23. Folder Structure

### 23.1 Monorepo Root

```
portfolio-cms/
├── apps/
│   ├── frontend/            # Next.js app (public site + admin dashboard)
│   └── backend/             # Node.js/Express API
├── packages/
│   ├── shared-types/         # Shared TypeScript types & Zod schemas
│   └── config/               # Shared ESLint/TSConfig/Prettier presets
├── docs/                     # This PRD + supplementary technical docs
├── .github/workflows/        # CI/CD pipelines
├── turbo.json                 # Turborepo pipeline config
├── pnpm-workspace.yaml
└── package.json
```

### 23.2 `apps/frontend`

```
frontend/
├── app/
│   ├── (public)/
│   │   ├── page.tsx                    # Home
│   │   ├── projects/page.tsx
│   │   ├── projects/[slug]/page.tsx
│   │   ├── contact/page.tsx
│   │   └── shared/[token]/page.tsx
│   └── (admin)/
│       ├── login/page.tsx
│       ├── admin/page.tsx              # Dashboard home
│       ├── admin/projects/...
│       ├── admin/media/page.tsx
│       ├── admin/analytics/page.tsx
│       ├── admin/contacts/page.tsx
│       └── admin/settings/...
├── components/                          # See §9.4
├── hooks/                               # useProjects, useAuth, useBlocks...
├── lib/                                  # api client, query client, utils
├── styles/
└── public/
```

### 23.3 `apps/backend`

```
backend/
├── src/
│   ├── modules/                         # See §10.3
│   ├── middleware/
│   ├── lib/                              # prisma, redis, storage, email clients
│   ├── utils/
│   ├── config/
│   └── server.ts
├── prisma/
│   ├── schema.prisma
│   └── migrations/
└── tests/
```

### 23.4 `packages/shared-types`

```
shared-types/
├── src/
│   ├── project.ts        # Project, ProjectStatus, ContentBlock, BlockType
│   ├── auth.ts            # Admin, Role, JWT payload shape
│   ├── media.ts
│   ├── analytics.ts
│   └── validation/        # Zod schemas reused by both frontend forms and backend routes
```

### 23.5 Assets & Uploads

Uploaded media is **never** stored on the application server's local disk (stateless deploys, horizontal scaling safety) — it goes directly to object storage (§25) via signed upload URLs. The `uploads/` concept from the brief maps to a Cloudflare R2 / S3 bucket, not a local folder, with local `apps/frontend/public/` reserved only for static, build-time assets (favicons, fonts, marketing images unrelated to project content).

---

## 24. Development Roadmap

| Phase                             | Focus                         | Key Deliverables                                                                                                          | Rough Duration\* |
| --------------------------------- | ----------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------- |
| **Phase 0 — Foundations**         | Infra & tooling               | Monorepo scaffold, CI/CD, DB provisioned, auth skeleton, deployment pipeline live end-to-end with a "hello world" page    | 1–2 weeks        |
| **Phase 1 — Core CRUD**           | Projects without rich content | Admin login, Project CRUD (metadata only), categories/tags, public Project List + basic Detail page (no block editor yet) | 2–3 weeks        |
| **Phase 2 — Content Builder**     | The core differentiator       | Content Blocks CRUD + reorder, all 13 block types rendering publicly, media upload pipeline, autosave                     | 3–4 weeks        |
| **Phase 3 — Sharing & Analytics** | Trust & insight features      | Share Links (full lifecycle), first-party analytics (views, events), admin analytics dashboard                            | 2 weeks          |
| **Phase 4 — Public Polish**       | Home page, SEO, performance   | Home page sections (§17.1), dark mode, animations, SEO metadata + sitemap, Core Web Vitals pass                           | 2 weeks          |
| **Phase 5 — Contact & Settings**  | Remaining MVP surface         | Contact form + spam protection, Settings screens, resume/availability                                                     | 1 week           |
| **Phase 6 — Hardening & Launch**  | Production readiness          | Security review against §21, load/perf testing, backup verification, launch                                               | 1–2 weeks        |
| **Phase 7+ — Future Backlog**     | Post-launch                   | Prioritized selection from §22 based on real usage                                                                        | Ongoing          |

\*Estimates assume 1–2 full-stack developers; adjust for team size. Treat as planning input, not a commitment.

---

## 25. Recommended Tech Stack

| Category                        | Recommendation                                              | Why                                                                                                                                                                              |
| ------------------------------- | ----------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Frontend Framework**          | Next.js 15 (App Router) + TypeScript                        | SSG/ISR for SEO-critical public pages; one framework for both public site and admin dashboard (§9.1)                                                                             |
| **Styling**                     | Tailwind CSS + shadcn/ui                                    | Fast, consistent, fully customizable (copy-in components, not a locked-in dependency)                                                                                            |
| **Backend Framework**           | Node.js + Express.js + TypeScript                           | Largest ecosystem, lowest onboarding risk for a small team (§10.1); Fastify is a strong performance-oriented alternative                                                         |
| **ORM**                         | Prisma                                                      | Type-safe queries end-to-end, first-class migrations, excellent TypeScript DX                                                                                                    |
| **Database**                    | PostgreSQL 16+                                              | Relational integrity for a genuinely relational domain; JSONB where flexibility is actually needed (§11.1)                                                                       |
| **Auth**                        | JWT (access + rotating refresh) + Argon2id                  | Stateless API auth with strong password hashing (§13)                                                                                                                            |
| **Object Storage**              | Cloudflare R2 (primary) / AWS S3 (alternative)              | R2 has zero egress fees, which matters for a media-heavy portfolio; fully S3-API-compatible so migration is low-risk                                                             |
| **CDN**                         | Cloudflare                                                  | Pairs naturally with R2; strong free tier; DDoS/bot mitigation included                                                                                                          |
| **Image Processing**            | Sharp (server-side) + `next/image` (client-side)            | Industry-standard Node image library; strips metadata and re-encodes on upload (security + performance)                                                                          |
| **Cache / Rate Limiting**       | Redis (Upstash, serverless-friendly)                        | Backs rate limiting and refresh-token/session lookups without a self-managed Redis box                                                                                           |
| **Email**                       | Resend                                                      | Modern DX, generous free tier, good deliverability for transactional email (contact notifications, password reset)                                                               |
| **Deployment — Frontend**       | Vercel                                                      | Best-in-class Next.js hosting, ISR/edge network support out of the box                                                                                                           |
| **Deployment — Backend + DB**   | Railway (primary) / Render / Fly.io (alternatives)          | Simple managed Postgres + Node hosting appropriate for this scale; self-hosted Docker + VPS (e.g., via Coolify) is a valid lower-cost alternative for teams wanting full control |
| **CI/CD**                       | GitHub Actions                                              | Free for reasonable usage, tight GitHub integration, easy to gate merges on lint/typecheck/test                                                                                  |
| **Monitoring / Error Tracking** | Sentry                                                      | Frontend + backend error tracking with source maps, minimal setup                                                                                                                |
| **Analytics**                   | First-party (own DB tables, §11) + optional Plausible/Umami | Matches the brief's explicit schema requirement; a privacy-friendly third party can supplement without replacing it                                                              |
| **Testing**                     | Vitest (unit) + Playwright (E2E)                            | Fast, modern, works cleanly across both frontend and backend in a TypeScript monorepo                                                                                            |
| **Monorepo Tooling**            | pnpm workspaces + Turborepo                                 | Efficient installs, cached/parallelized builds across `apps/` and `packages/`                                                                                                    |

---

## 26. Wireframe Diagrams (ASCII)

### 26.1 Home Page

```
┌──────────────────────────────────────────────────────────┐
│  Logo/Name                     Projects  Contact   🌙     │
├──────────────────────────────────────────────────────────┤
│                                                            │
│        Hi, I'm Maya — Product Designer & Developer        │
│        Building fast, thoughtful digital products.        │
│                    [ View My Work → ]                      │
│                                                            │
├──────────────────────────────────────────────────────────┤
│  About                                                     │
│  ┌────────┐   Short bio paragraph about Maya's background  │
│  │ Photo  │   and approach to design/dev work...           │
│  └────────┘                                                │
├──────────────────────────────────────────────────────────┤
│  Skills:  [Product Design] [React] [TypeScript] [Figma]    │
├──────────────────────────────────────────────────────────┤
│  Featured Projects                                          │
│  ┌───────────┐ ┌───────────┐ ┌───────────┐                 │
│  │  Project  │ │  Project  │ │  Project  │                 │
│  │  Card 1   │ │  Card 2   │ │  Card 3   │                 │
│  └───────────┘ └───────────┘ └───────────┘                 │
├──────────────────────────────────────────────────────────┤
│  Experience Timeline    │    Services offered              │
├──────────────────────────────────────────────────────────┤
│              Let's build something together                │
│                  [ Get In Touch → ]                          │
├──────────────────────────────────────────────────────────┤
│  Footer: socials · resume · © 2026                          │
└──────────────────────────────────────────────────────────┘
```

### 26.2 Project List Page

```
┌──────────────────────────────────────────────────────────┐
│  Projects                                                   │
│  [ 🔍 Search projects...            ]  [Sort ▾] [Filter ▾]  │
│  Filters: [All] [UX] [Frontend] [Mobile]  Tech: [React ×]   │
├──────────────────────────────────────────────────────────┤
│  ┌───────────┐  ┌───────────┐  ┌───────────┐               │
│  │  image    │  │  image    │  │  image    │               │
│  │  Title    │  │  Title    │  │  Title    │               │
│  │  desc...  │  │  desc...  │  │  desc...  │               │
│  │  tags·time│  │  tags·time│  │  tags·time│               │
│  └───────────┘  └───────────┘  └───────────┘               │
│           ... (12 per page) ...                             │
├──────────────────────────────────────────────────────────┤
│                 ◄  1  2  3  4  ►                              │
└──────────────────────────────────────────────────────────┘
```

### 26.3 Project Detail Page

```
┌──────────────────────────────────────────────────────────┐
│  ← Back to Projects                            Share ⤴     │
│                                                              │
│  Riverside Banking App Redesign                             │
│  Client: Riverside Bank · 6 min read · 2025                 │
├──────────────────────────────┬─────────────────────────────┤
│                                │  Tech Stack:                │
│   [ Hero / Gallery Image ]    │  Figma · React Native · TS   │
│                                │                              │
│   Case study content blocks   │  Timeline:                   │
│   render here in order —      │  Started Jan 2025            │
│   headings, paragraphs,       │  Completed Mar 2025           │
│   images, code, quotes...     │                              │
│                                │  [ View Live ] [ GitHub ]    │
│                                │  [ Download Case Study PDF ] │
├──────────────────────────────┴─────────────────────────────┤
│  ◄ Previous Project                    Next Project ►        │
│  Related Projects: [card] [card] [card]                       │
└──────────────────────────────────────────────────────────┘
```

### 26.4 Admin Dashboard

```
┌──────────────────────────────────────────────────────────┐
│ ☰  Portfolio CMS                       🔍       👤 Maya ▾  │
├───────────┬────────────────────────────────────────────────┤
│ Dashboard │  Total Projects: 24   Views (30d): 3,204        │
│ Projects  │  Storage: 2.1 / 10 GB   Unread Messages: 3      │
│ Media     │  ┌──────────────────────────────────┐           │
│ Analytics │  │      Views trend (30 days)         │           │
│ Contacts  │  └──────────────────────────────────┘           │
│ Settings  │  Recent Projects        Draft Projects            │
│           │  • Riverside Bank...    • New Portfolio Concept    │
│ ───────── │  • Acme Rebrand         • Untitled Draft            │
│ + Add     │                                                    │
│  Project  │                                                    │
└───────────┴────────────────────────────────────────────────┘
```

### 26.5 Content Builder

````
┌──────────────────────────────────────────────────────────┐
│  ← Projects   Riverside Banking App     [Preview] [Publish] │
│  Saved ✓                                                     │
├──────────────────────────────────────────────────────────┤
│  ⠿ [ H2 ]  The Challenge                            ⋯       │
│  ⠿ [ ¶ ]   Riverside's mobile banking app had a...  ⋯       │
│  ⠿ [ 🖼 ]  [ image thumbnail ]  caption: "Old flow"  ⋯       │
│  ⠿ [ 💬 ]  "Support tickets dropped 30%" — CX Lead   ⋯       │
│  ⠿ [ </> ] ```tsx  code preview...  ```              ⋯       │
│         [+ Add block]                                        │
├──────────────────────────────────────────────────────────┤
│  ⠿ = drag handle     ⋯ = block menu (duplicate/delete/       │
│                          collapse)                             │
└──────────────────────────────────────────────────────────┘
````

### 26.6 Admin Login

```
┌───────────────────────────────┐
│                                │
│        Portfolio CMS           │
│                                │
│   Email    [_______________]  │
│   Password [_______________]  │
│                                │
│         [   Log In   ]        │
│                                │
│      Forgot password?          │
└───────────────────────────────┘
```

---

## 27. Screen by Screen UI Description

### 27.1 Home

Full-bleed hero with a single strong CTA above the fold; sections below use consistent vertical rhythm (see document design principles: generous whitespace, one clear focal point per section). Dark mode swaps a CSS-variable palette, not separate markup. Scroll-triggered fade/slide-in on each section, disabled entirely when `prefers-reduced-motion` is set.

### 27.2 Projects List

Sticky filter/search bar on scroll for long lists. Cards use a consistent 3:2 image aspect ratio to avoid layout jitter as content loads. Loading state: skeleton cards (not a spinner) to preserve layout stability. Empty state includes a friendly illustration/message plus a "clear filters" button.

### 27.3 Project Detail

Two-column layout on desktop (content + sticky metadata sidebar), single-column stacked on mobile (metadata moves below the hero, above the content). Lightbox opens on any gallery/image click, closes on `Esc`/backdrop click/swipe-down (mobile).

### 27.4 Contact

Single-column centered form, inline validation errors (not just on submit), disabled submit button with spinner during the request, and a persistent success state replacing the form (not a dismissible toast alone) so the visitor has clear confirmation.

### 27.5 Admin Login

Minimal, centered, no site chrome (no sidebar/nav) — intentionally distraction-free and clearly distinct from both the public site and the dashboard, so it's obvious this is a private entry point.

### 27.6 Admin Dashboard Home

Information-dense stat cards up top, trend chart, then two side-by-side lists (Recent / Draft). Every stat card and list item is clickable through to its detail view — no dead-end summaries.

### 27.7 Project Editor (Metadata)

Long-form settings organized into collapsible groups (Basics, SEO, Technical Details, Visibility) rather than one giant scroll, so the Owner isn't overwhelmed on a 20+ field form. Autosave indicator shared with the Content Builder for a consistent mental model.

### 27.8 Content Builder

The primary "flow state" screen — full-height, minimal chrome, block list dominates the viewport. The type picker (`/` command or `+` button) is searchable and shows a live icon preview per block type. Live Preview can render side-by-side (desktop, wide viewport) or as a full-screen toggle (mobile/narrow).

### 27.9 Media Library

Grid of thumbnails with hover-reveal metadata (dimensions, size, upload date); a picker variant of this exact screen renders inside a modal when selecting media for a block, so the Owner never has to context-switch to a separate tab mid-edit.

### 27.10 Settings

Grouped into Site Info, SEO Defaults, Social Links, Resume/Availability, and (Owner-only) Admin Management — mirroring the grouping logic used in the Project Editor for consistency across the whole admin experience.

### 27.11 Share Link Manager

Lives as a panel within a project's edit view (not a separate top-level nav item) since links are always scoped to one project. Each link row shows status (Active/Expired/Disabled) as a colored badge, expiry countdown where applicable, and one-click Copy/Disable/Regenerate/Delete actions.

### 27.12 Analytics (Site-wide & Per-Project)

Chart-first layout: trend line at top, ranked table below (top projects or top referrers depending on context). Date-range selector (7/30/90 days, custom) is consistent across both site-wide and per-project views.

---

## 28. Feature Checklist

### 28.1 Authentication & Admin

- [ ] Invite-only admin account creation (Owner + Editor roles) — **MVP**
- [ ] JWT login/refresh/logout — **MVP**
- [ ] Forgot/reset password flow — **MVP**
- [ ] Two-factor authentication (2FA) — **Future**
- [ ] Full audit log UI — **Future**

### 28.2 Project Management

- [ ] Full project metadata editor (all fields, §15.1) — **MVP**
- [ ] Slug auto-generation + uniqueness check — **MVP**
- [ ] Status lifecycle (Draft/Published/Hidden/Archived) — **MVP**
- [ ] Featured & Private flags — **MVP**
- [ ] Duplicate project — **MVP**
- [ ] Scheduled publishing (future publish date automation) — **Future**
- [ ] Version history / revision comparison — **Future**

### 28.3 Content Builder

- [ ] All 13 block types (§16.2) — **MVP**
- [ ] Drag/drop reorder, duplicate, delete, collapse/expand — **MVP**
- [ ] Autosave + unpublished-changes indicator — **MVP**
- [ ] Undo/redo — **MVP**
- [ ] Keyboard shortcuts (§16.5) — **MVP**
- [ ] Real-time multi-admin collaboration — **Future**
- [ ] Block templates/snippets library — **Future**

### 28.4 Media

- [ ] Upload (image/video/PDF/audio) — **MVP**
- [ ] Compression + thumbnail generation — **MVP**
- [ ] Media library with search/filter — **MVP**
- [ ] SVG sanitization — **MVP**
- [ ] AI alt-text suggestions — **Future**

### 28.5 Public Portfolio

- [ ] Home page (all sections, §17.1) — **MVP**
- [ ] Project list: filter/search/sort/pagination — **MVP**
- [ ] Project detail (all features, §17.3) — **MVP**
- [ ] Dark mode — **MVP**
- [ ] Infinite scroll (in addition to pagination) — **Future**
- [ ] Visitor bookmarks — **Future**

### 28.6 Sharing & Analytics

- [ ] Share Link full lifecycle (create/disable/regenerate/delete) — **MVP**
- [ ] Share Link analytics (views, unique visitors) — **MVP**
- [ ] Site-wide + per-project analytics dashboard — **MVP**
- [ ] Exportable analytics reports — **Future**
- [ ] Heatmaps/scroll-depth — **Future**

### 28.7 Contact

- [ ] Contact form + spam protection (honeypot + rate limit) — **MVP**
- [ ] Admin contact inbox — **MVP**
- [ ] CAPTCHA (Turnstile) — **Future** (add if spam volume warrants)

### 28.8 SEO & Performance

- [ ] Full meta tags + OG/Twitter cards — **MVP**
- [ ] JSON-LD structured data — **MVP**
- [ ] Auto sitemap.xml / robots.txt — **MVP**
- [ ] Core Web Vitals targets met — **MVP**
- [ ] A/B testing — **Future**

### 28.9 Security

- [ ] Argon2id hashing, rate limiting, CSRF/XSS/SQLi mitigations (§21) — **MVP**
- [ ] Security headers (CSP/HSTS/etc.) — **MVP**
- [ ] Sanitized Custom HTML & allowlisted Embeds — **MVP**
- [ ] 2FA — **Future**
- [ ] Full audit trail UI — **Future**

---

## 29. MVP vs Future Release

| Feature Area                           | MVP | Phase 2 (Fast Follow) | Future Backlog |
| -------------------------------------- | :-: | :-------------------: | :------------: |
| Project CRUD + metadata                |  ✅  |                       |                |
| Content Builder (all block types)      |  ✅  |                       |                |
| Media upload & library                 |  ✅  |                       |                |
| Public site (Home/List/Detail/Contact) |  ✅  |                       |                |
| Dark mode & animations                 |  ✅  |                       |                |
| Share Links                            |  ✅  |                       |                |
| First-party analytics                  |  ✅  |                       |                |
| SEO (meta, JSON-LD, sitemap)           |  ✅  |                       |                |
| Editor role (multi-admin)              |     |           ✅           |                |
| Bulk project actions                   |     |           ✅           |                |
| CAPTCHA on contact form                |     |           ✅           |                |
| Scheduled publishing                   |     |           ✅           |                |
| Version history & diff                 |     |                       |        ✅       |
| Real-time collaboration                |     |                       |        ✅       |
| Client portal                          |     |                       |        ✅       |
| Public API / webhooks / plugins        |     |                       |        ✅       |
| PWA / native mobile app                |     |                       |        ✅       |
| 2FA & full audit log UI                |     |                       |        ✅       |
| Monetization features                  |     |                       |        ✅       |

**MVP philosophy:** ship a fast, secure, fully-featured *core* — every item a real portfolio owner needs on day one — before layering on collaboration, automation, and platform features that only matter once the core product is in daily use.

---

## 30. Conclusion

This PRD specifies a complete, security-conscious, developer-ready plan for a portfolio website with a purpose-built CMS: a fast, SEO-optimized public site backed by a Notion-style content builder, first-party analytics, and a secure shareable-link system for controlled distribution of unpublished work. The recommended stack (Next.js, Express, PostgreSQL/Prisma, R2, Redis) is mainstream enough to hire and onboard against quickly, while the modular monolith architecture and normalized schema in §8–§11 leave clear seams for every item in the §22 future backlog without requiring a rewrite.

**Recommended next steps:**

1. Confirm or amend the assumptions in §1.5 — these are the decisions most likely to need the Owner's sign-off before estimation.
2. Stand up Phase 0 (§24) — repo, CI/CD, and a deployed "hello world" — to validate the infrastructure choices early.
3. Treat §11 (Database Design) and §12 (API Architecture) as the contract between frontend and backend work streams so both can proceed in parallel from Phase 1 onward.
4. Revisit §29 at the end of each phase to re-prioritize the Future Backlog based on real usage once the MVP is live.

---

*End of Document — Portfolio CMS PRD v1.0*
