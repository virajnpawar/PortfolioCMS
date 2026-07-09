"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { FolderKanban, Image, BarChart3, Mail, Settings, LayoutDashboard } from "lucide-react";
import { cn } from "@/lib/utils";
import { signOut } from "@/lib/auth-client";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/projects", label: "Projects", icon: FolderKanban },
  { href: "/admin/media", label: "Media", icon: Image },
  { href: "/admin/analytics", label: "Analytics", icon: BarChart3 },
  { href: "/admin/contacts", label: "Contacts", icon: Mail },
  { href: "/admin/settings", label: "Settings", icon: Settings },
] as const;

export function AdminSidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex h-screen w-60 flex-col border-r border-border bg-card px-sm py-lg">
      <div className="px-sm pb-lg font-display text-title text-foreground">Portfolio CMS</div>

      <nav className="flex flex-1 flex-col gap-xxs">
        {NAV.map(({ href, label, icon: Icon }) => {
          const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex items-center gap-sm rounded-md px-sm py-xs text-body-sm transition-colors",
                active
                  ? "bg-primary/10 font-semibold text-primary"
                  : "text-muted hover:bg-foreground/5 hover:text-foreground",
              )}
            >
              <Icon size={18} aria-hidden />
              {label}
            </Link>
          );
        })}
      </nav>

      <Link
        href="/admin/projects/new"
        className="mb-sm rounded-md bg-primary px-sm py-xs text-center text-button text-white hover:bg-primary-active"
      >
        + Add Project
      </Link>
      <button
        onClick={() => signOut()}
        className="rounded-md border border-border px-sm py-xs text-body-sm text-muted hover:text-foreground"
      >
        Sign out
      </button>
    </aside>
  );
}
