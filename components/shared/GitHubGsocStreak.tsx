"use client";

import React, { useEffect, useState } from "react";
import { GitCommit, Flame } from "lucide-react";

// 5x7 pixel-font bitmaps for G, S, O, C
const LETTERS: Record<string, number[][]> = {
  G: [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 0],
    [1, 0, 1, 1, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  S: [
    [0, 1, 1, 1, 1],
    [1, 0, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [0, 1, 1, 1, 0],
    [0, 0, 0, 0, 1],
    [0, 0, 0, 0, 1],
    [1, 1, 1, 1, 0],
  ],
  O: [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
  C: [
    [0, 1, 1, 1, 0],
    [1, 0, 0, 0, 1],
    [1, 0, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [1, 0, 0, 0, 0],
    [1, 0, 0, 0, 1],
    [0, 1, 1, 1, 0],
  ],
};

const COLS = 25;
const ROWS = 7;

function buildGsocGrid(): boolean[][] {
  const grid: boolean[][] = Array.from({ length: ROWS }, () =>
    Array.from({ length: COLS }, () => false)
  );
  const word = ["G", "S", "O", "C"];
  let startCol = 1;
  for (const ch of word) {
    const bmp = LETTERS[ch];
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < 5; c++) {
        if (bmp[r][c] === 1 && startCol + c < COLS) {
          grid[r][startCol + c] = true;
        }
      }
    }
    startCol += 6;
  }
  return grid;
}

const GSOC_GRID = buildGsocGrid();

export function GitHubGsocStreak({ username }: { username?: string }) {
  const [scanCol, setScanCol] = useState(0);
  const [tick, setTick] = useState(0);

  useEffect(() => {
    const reduced =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const id = setInterval(() => {
      setScanCol((c) => (c + 1) % COLS);
      setTick((t) => t + 1);
    }, 160);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative border border-[var(--border)] bg-[#111111] text-white p-5 sm:p-6 shadow-[var(--shadow-md)]">
      {/* Corner markers */}
      <span aria-hidden="true" className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[#FF6B00]" />
      <span aria-hidden="true" className="absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[#FF6B00]" />
      <span aria-hidden="true" className="absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[#FF6B00]" />
      <span aria-hidden="true" className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[#FF6B00]" />

      <div className="flex items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[#A3A3A3]">
          <GitCommit className="h-4 w-4 text-[#FF6B00]" />
          <span>GITHUB_STREAK // {username?.trim() || "GSOC_2027"}</span>
        </div>
        <span className="inline-flex items-center gap-1 rounded-[4px] bg-[#FF6B00]/20 text-[#FF6B00] px-2 py-0.5 text-[11px] font-mono font-bold">
          <Flame className="h-3 w-3" />
          LIVE
        </span>
      </div>

      {/* Animated 25x7 GitHub Contribution Dot-Matrix spelling "GSOC" */}
      <div
        className="grid gap-1 sm:gap-1.5 py-2"
        style={{ gridTemplateColumns: `repeat(${COLS}, minmax(0, 1fr))` }}
        aria-label="Animated GitHub contribution graph spelling GSOC"
      >
        {GSOC_GRID.map((row, rIdx) =>
          row.map((isGsocDot, cIdx) => {
            const distFromScan = Math.abs(cIdx - scanCol);
            const isScanWave = distFromScan === 0;
            const isAmbientActive =
              !isGsocDot && ((rIdx * 7 + cIdx * 13 + Math.floor(tick / 4)) % 19 === 0);

            let bg = "#1E1E1E";
            let scale = "scale(1)";

            if (isGsocDot) {
              if (isScanWave) {
                bg = "#FFB366";
                scale = "scale(1.22)";
              } else if (distFromScan === 1) {
                bg = "#FF6B00";
                scale = "scale(1.08)";
              } else {
                bg = "#FF6B00";
              }
            } else if (isScanWave) {
              bg = "#2B2B2B";
            } else if (isAmbientActive) {
              bg = "#157347";
            }

            return (
              <span
                key={`${rIdx}-${cIdx}`}
                className="aspect-square rounded-[2px] transition-all duration-150"
                style={{
                  backgroundColor: bg,
                  transform: scale,
                }}
              />
            );
          })
        )}
      </div>

      {/* Footer legend & live counters */}
      <div className="mt-4 pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono text-[#A3A3A3]">
        <span>PATTERN: G-S-O-C // 148-DAY STREAK</span>
        <div className="flex items-center gap-1.5">
          <span>Less</span>
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#1E1E1E]" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#157347]" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#FF6B00]" />
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[#FFB366]" />
          <span>More</span>
        </div>
      </div>
    </div>
  );
}
