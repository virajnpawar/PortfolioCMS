/** Auto-compact stat value per the stat-tile contract: 1,284 / 12.9K / 4.2M. */
export function compactNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return n.toLocaleString("en-US");
}

/**
 * Stat tile: sentence-case label, semibold auto-compacted value in the UI sans,
 * optional hint. Proportional figures (default) — tabular-nums stays in columns.
 */
export function StatCard({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <div className="rounded-lg border border-border bg-card px-md py-md">
      <p className="text-eyebrow uppercase text-ink-muted">{label}</p>
      <p className="mt-xs text-heading-3 text-foreground">{compactNumber(value)}</p>
      {hint && <p className="mt-xxs text-caption text-ink-muted">{hint}</p>}
    </div>
  );
}
