"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";

/**
 * Phase 1 dashboard placeholder. Stat cards + charts land in Phase 3 (§14). Auth +
 * shell are provided by the admin layout.
 */
export default function AdminHome() {
  const { data: session } = useSession();

  return (
    <main className="mx-auto max-w-content p-xxl">
      <h1 className="font-display text-heading-1 text-foreground">Dashboard</h1>
      <p className="mt-sm text-body-md text-muted">
        Signed in as <strong className="text-foreground">{session?.user.email}</strong>.
      </p>

      <div className="mt-xl flex flex-wrap gap-md">
        <Link
          href="/admin/projects"
          className="rounded-lg border border-border bg-card px-lg py-md text-body-md text-foreground hover:border-primary"
        >
          Manage projects →
        </Link>
        <Link
          href="/admin/projects/new"
          className="rounded-lg bg-primary px-lg py-md text-button text-white hover:bg-primary-active"
        >
          + New project
        </Link>
      </div>
    </main>
  );
}
