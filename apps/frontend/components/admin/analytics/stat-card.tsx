import { Card } from "@/components/ui/card";
import { NumberStat } from "@/components/smoothui/number-stat";

/** Auto-compact stat value per the stat-tile contract: 1,284 / 12.9K / 4.2M. */
export function compactNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  if (n >= 10_000) return `${(n / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  return n.toLocaleString("en-US");
}

/**
 * Stat tile on a shadcn Card: sentence-case label, semibold auto-compacted value
 * rolled in via SmoothUI's NumberStat digit animation, optional hint.
 */
export function StatCard({ label, value, hint }: { label: string; value: number; hint?: string }) {
  return (
    <Card className="gap-1.5 px-5 py-5">
      <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
      <p className="text-2xl font-semibold tracking-tight text-foreground">
        <NumberStat value={compactNumber(value)} />
      </p>
      {hint && <p className="text-xs text-muted-foreground">{hint}</p>}
    </Card>
  );
}
