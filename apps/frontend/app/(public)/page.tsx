import Link from "next/link";

/**
 * Phase 0 placeholder Home — proves the design-system wiring (Averia display font,
 * Inter UI font, brand color, token spacing/radii). The real Home sections (§17.1)
 * land in Phase 4.
 */
export default function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-content flex-col items-center justify-center gap-lg px-md text-center">
      <span className="font-sans text-eyebrow uppercase text-ink-muted">
        Portfolio CMS · Phase 0
      </span>

      <h1 className="font-display text-display-2 text-foreground md:text-display-1">
        The foundation is live.
      </h1>

      {/* v4 note: max-w-xl resolves from the spacing scale now (28px) — pin the v3 container size explicitly */}
      <p className="max-w-[36rem] font-sans text-body-md text-ink-muted">
        Monorepo, design tokens, Express API, Better Auth, and Prisma are wired up.
        Project CRUD and the block-based Content Builder come next.
      </p>

      <div className="mt-sm flex flex-wrap items-center justify-center gap-sm">
        <Link
          href="/login"
          className="rounded-full bg-primary px-xl py-sm font-sans text-button text-white transition-colors hover:bg-primary-active"
        >
          Admin login
        </Link>
        <a
          href="http://localhost:4000/api/v1/health"
          className="rounded-md border border-border px-lg py-sm font-sans text-button text-foreground shadow-lift"
        >
          API health
        </a>
      </div>
    </main>
  );
}
