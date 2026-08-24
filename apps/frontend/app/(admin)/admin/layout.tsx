"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useSession } from "@/lib/auth-client";
import { AdminSidebar } from "@/components/admin/admin-sidebar";
import GridLoader from "@/components/smoothui/grid-loader";

/**
 * Admin shell + auth guard. Applies to /admin/* only (login lives at /login,
 * outside this layout). Redirects unauthenticated visitors to the login page.
 */
export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const { data: session, isPending } = useSession();

  useEffect(() => {
    if (!isPending && !session) router.replace("/login");
  }, [isPending, session, router]);

  if (isPending) {
    return (
      <div className="grid h-screen place-items-center text-body-md text-muted-foreground">
        <GridLoader color="var(--foreground)" />
      </div>
    );
  }
  if (!session) return null; // redirecting

  return (
    <div className="flex min-h-screen">
      <AdminSidebar />
      <div className="flex-1 overflow-y-auto">{children}</div>
    </div>
  );
}
