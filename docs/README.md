# Planning Documents

The source-of-truth documents for Portfolio CMS:

- **`portfolio-cms-prd.md`** — full product requirements (vision, sitemap, schema §11, API §12, security §21, roadmap §24).
- **`Technology_Stack.md`** — technology rationale and alternatives.
- **`design.md`** — the design system (colors, typography, spacing, components). Tokens are transcribed into `apps/frontend/tailwind.config.ts`.
- **`Guidelines.md`** — working guidelines.

> Confirmed build decisions that supersede doc conflicts: **Better Auth** (not raw JWT),
> **Vercel + Railway + R2**, **pnpm + Turborepo monorepo**, **single-Owner MVP** (Editor
> role schema-ready but UI deferred).
