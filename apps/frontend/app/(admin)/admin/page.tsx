"use client";

import Link from "next/link";
import { useSession } from "@/lib/auth-client";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

/**
 * Phase 1 dashboard placeholder. Stat cards + charts land in Phase 3 (§14). Auth +
 * shell are provided by the admin layout.
 */
export default function AdminHome() {
  const { data: session } = useSession();

  return (
    <main className="mx-auto flex max-w-content flex-col gap-xl p-xxl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-foreground">Dashboard</h1>
        <p className="mt-xs text-sm text-muted-foreground">
          Signed in as <strong className="font-medium text-foreground">{session?.user.email}</strong>.
        </p>
      </div>

      <div className="flex flex-wrap gap-md">
        <Button variant="outline" size="lg" asChild>
          <Link href="/admin/projects">Manage projects →</Link>
        </Button>
        <Button size="lg" asChild>
          <Link href="/admin/projects/new">+ New project</Link>
        </Button>
      </div>

      <Card className="px-5 py-5">
        <p className="text-sm text-muted-foreground">
          Site-wide stats live in <Link href="/admin/analytics" className="text-primary underline">Analytics</Link>.
        </p>
      </Card>
    </main>
  );
}
