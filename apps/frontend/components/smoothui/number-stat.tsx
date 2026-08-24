"use client";

import { useEffect, useRef } from "react";

import { cn } from "@/lib/utils";

/**
 * Display-only variant of SmoothUI's number-flow (components/smoothui/number-flow):
 * same direction-aware digit roll via the slide-in/out-up/down classes defined in
 * app/globals.css, minus the +/- stepper — stat tiles need a passive readout that
 * also handles locale grouping and values beyond 999 (the registry component is a
 * fixed 3-digit stepper).
 */

function animateDigit(prev: HTMLElement | null, next: HTMLElement | null, increasing: boolean) {
  if (!prev || !next || prev.textContent === next.textContent) return;
  const outClass = increasing ? "slide-out-up" : "slide-out-down";
  const inClass = increasing ? "slide-in-up" : "slide-in-down";
  prev.classList.add(outClass);
  next.classList.add(inClass);
  const done = () => {
    prev.classList.remove("slide-out-up", "slide-out-down");
    next.classList.remove("slide-in-up", "slide-in-down");
    next.removeEventListener("animationend", done);
  };
  next.addEventListener("animationend", done);
}

export function NumberStat({
  value,
  className,
}: {
  /** Raw number (locale-formatted) or pre-formatted string (e.g. "12.9K"). */
  value: number | string;
  className?: string;
}) {
  const text = typeof value === "number" ? value.toLocaleString("en-US") : value;
  // Comparable magnitude for direction detection; pre-formatted strings ("12.9K")
  // degrade to their leading float.
  const numeric = typeof value === "number" ? value : Number.parseFloat(value) || 0;
  const chars = text.split("");
  const stateRef = useRef<{ value: number; chars: string[]; els: (HTMLElement | null)[] }>({
    value: numeric,
    chars,
    els: [],
  });

  // Previous chars right-aligned against the current string (odometer-style).
  // New leading chars (the "1," appearing in 999 → 1,024) have no counterpart.
  const prev = stateRef.current;
  const prevText = prev.chars.join("");
  const offset = text.length - prevText.length;
  const prevChars: (string | undefined)[] =
    prevText === text
      ? chars.map(() => undefined)
      : chars.map((_, i) => {
          const j = i - offset;
          return j >= 0 && j < prev.chars.length ? prev.chars[j] : undefined;
        });

  useEffect(() => {
    const p = stateRef.current;
    if (p.chars.join("") === text) return;
    const increasing = numeric >= p.value;
    chars.forEach((_, i) => {
      if (prevChars[i] !== undefined) {
        const col = p.els[i];
        animateDigit(
          (col?.firstElementChild as HTMLElement | null) ?? null,
          (col?.lastElementChild as HTMLElement | null) ?? null,
          increasing
        );
      }
    });
    stateRef.current = { value: numeric, chars, els: p.els };
  }, [text, numeric]);

  return (
    <span className={cn("inline-flex tabular-nums", className)} aria-live="polite">
      {chars.map((ch, i) => (
        <span
          key={i}
          ref={(el) => {
            stateRef.current.els[i] = el;
          }}
          className="relative inline-block overflow-hidden"
        >
          {prevChars[i] !== undefined && (
            <span
              aria-hidden
              className="absolute inset-0 flex items-center justify-center"
              style={{ transform: "translateY(-100%)" }}
            >
              {prevChars[i]}
            </span>
          )}
          <span className="flex items-center justify-center">{ch}</span>
        </span>
      ))}
    </span>
  );
}
