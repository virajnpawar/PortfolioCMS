"use client";

import { useEffect, type MouseEvent, type ReactNode } from "react";
import type { AnalyticsEventType } from "@portfolio/shared-types";

const BASE = process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000";
const SESSION_KEY = "portfolio.analytics.sessionId";

/**
 * Stable per-browser session id: crypto.randomUUID persisted in localStorage.
 * The server salts + hashes it before storage; only the ephemeral redis dedup
 * key ever sees the raw value. Falls back to a random id when localStorage is
 * unavailable (private mode etc.) — still unique-ish, just not persistent.
 */
function getSessionId(): string {
  try {
    const existing = localStorage.getItem(SESSION_KEY);
    if (existing) return existing;
    const fresh = crypto.randomUUID();
    localStorage.setItem(SESSION_KEY, fresh);
    return fresh;
  } catch {
    return crypto.randomUUID();
  }
}

/** Fire-and-forget POST that never throws into the render/error path. */
function post(path: string, body: unknown): void {
  fetch(`${BASE}/api/v1/analytics${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    keepalive: true,
  }).catch(() => {});
}

/** Renders nothing; POSTs one (deduped server-side) view on mount. §12.6 */
export function TrackView({ projectId }: { projectId: string }) {
  useEffect(() => {
    post("/track", {
      projectId,
      sessionId: getSessionId(),
      referrer: document.referrer || undefined,
    });
  }, [projectId]);
  return null;
}

/**
 * Plain anchor that reports a click event before navigating. Navigation is
 * never blocked — the event rides along with keepalive so it survives
 * page unload on external links.
 */
export function TrackEventLink({
  projectId,
  href,
  label,
  eventType = "outbound_click",
  className,
  children,
}: {
  projectId: string;
  href: string;
  label: string;
  eventType?: AnalyticsEventType;
  className?: string;
  children: ReactNode;
}) {
  function onClick(_e: MouseEvent<HTMLAnchorElement>) {
    post("/event", { eventType, projectId, metadata: { label, url: href } });
  }

  return (
    <a href={href} onClick={onClick} className={className}>
      {children}
    </a>
  );
}
