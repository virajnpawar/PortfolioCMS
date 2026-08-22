"use client";

import { useEffect, useState } from "react";
import { useTheme } from "next-themes";

/**
 * Chart series color per theme — dark is its own validated step
 * (#078bff on #191817), not an automatic flip of the light brand color.
 * Validated with the dataviz six-checks script: both pass contrast ≥ 3:1,
 * lightness band, and chroma floor on their surfaces.
 */
export const SERIES = { light: "#1e00ff", dark: "#078bff" } as const;

/** `mounted` false until next-themes resolves on the client (guard SSR markup). */
export function useSeriesTheme(): { series: string; isDark: boolean; mounted: boolean } {
  const { resolvedTheme } = useTheme();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const isDark = mounted && resolvedTheme === "dark";
  return { series: isDark ? SERIES.dark : SERIES.light, isDark, mounted };
}
