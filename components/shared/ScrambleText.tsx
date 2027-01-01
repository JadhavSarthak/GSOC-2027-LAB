"use client";

import React, { useEffect, useState } from "react";

const CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#/_";

export function ScrambleText({
  text,
  className,
  durationMs = 480,
}: {
  text: string;
  className?: string;
  durationMs?: number;
}) {
  const [display, setDisplay] = useState(text);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) {
      setDisplay(text);
      return;
    }

    let rafId = 0;
    const start = performance.now();

    const frame = (now: number) => {
      const elapsed = now - start;
      const progress = Math.min(elapsed / durationMs, 1);
      const revealedCount = Math.floor(progress * text.length);

      let next = "";
      for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (ch === " " || i < revealedCount) {
          next += ch;
        } else {
          next += CHARS[(i + Math.floor(elapsed / 35)) % CHARS.length];
        }
      }
      setDisplay(next);

      if (progress < 1) {
        rafId = requestAnimationFrame(frame);
      } else {
        setDisplay(text);
      }
    };

    rafId = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(rafId);
  }, [text, durationMs]);

  return <span className={className}>{display}</span>;
}
