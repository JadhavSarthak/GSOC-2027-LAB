"use client";

import React, { useMemo } from "react";
import { Flame } from "lucide-react";
import { Card } from "@/components/ui/Primitives";
import type { Contribution } from "@/types";
import { cn } from "@/lib/utils";

type DayCell = {
  ymd: string;
  monthIndex: number;
  day: number;
  inRange: boolean;
};

const MONTH_NAMES = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function toYmd(d: Date): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

/**
 * Builds weekly columns from Dec 2026 through March 31, 2027 (GitHub-style 7-row heatmap).
 */
function buildHeatmapWeeks(): DayCell[][] {
  // Start on Sunday of the week containing Dec 1, 2026
  const start = new Date(2026, 11, 1);
  start.setDate(start.getDate() - start.getDay());

  // End on Saturday of the week containing Mar 31, 2027
  const end = new Date(2027, 2, 31);
  end.setDate(end.getDate() + (6 - end.getDay()));

  const rangeStart = new Date(2026, 11, 1);
  const rangeEnd = new Date(2027, 2, 31);

  const weeks: DayCell[][] = [];
  const cursor = new Date(start);

  while (cursor <= end) {
    const week: DayCell[] = [];
    for (let dow = 0; dow < 7; dow++) {
      const ymd = toYmd(cursor);
      const inRange = cursor >= rangeStart && cursor <= rangeEnd;
      week.push({
        ymd,
        monthIndex: cursor.getMonth(),
        day: cursor.getDate(),
        inRange,
      });
      cursor.setDate(cursor.getDate() + 1);
    }
    weeks.push(week);
  }

  return weeks;
}

const HEATMAP_WEEKS = buildHeatmapWeeks();

export function TrackerActivityCalendar({
  contributions,
  onSelectDate,
}: {
  contributions: Contribution[];
  onSelectDate: (date: string) => void;
}) {
  const countsByDate = useMemo(() => {
    const map: Record<string, Contribution[]> = {};
    for (const c of contributions) {
      if (!c.date) continue;
      if (!map[c.date]) map[c.date] = [];
      map[c.date].push(c);
    }
    return map;
  }, [contributions]);

  const totalInChart = useMemo(() => {
    const valid = new Set(HEATMAP_WEEKS.flat().map((d) => d.ymd));
    return contributions.filter((c) => valid.has(c.date)).length;
  }, [contributions]);

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
        <div>
          <h2 className="text-base font-bold">
            {totalInChart} {totalInChart === 1 ? "contribution" : "contributions"} logged through
            March 2027
          </h2>
          <p className="text-xs text-[var(--text-muted)]">
            GitHub-style commit chart — squares turn red when you log an issue, PR, or commit.
            Click any square to log for that day.
          </p>
        </div>

        <div className="flex items-center gap-1.5 text-[11px] font-mono text-[var(--text-muted)] shrink-0">
          <span>Less</span>
          <span className="h-3 w-3 rounded-[2px] border border-[var(--border)] bg-[var(--surface-subtle)]" />
          <span className="h-3 w-3 rounded-[2px] bg-[#FFA8A8] dark:bg-[#7F1D1D]" />
          <span className="h-3 w-3 rounded-[2px] bg-[#FA5252]" />
          <span className="h-3 w-3 rounded-[2px] bg-[var(--status-closed)]" />
          <span className="inline-flex items-center gap-0.5 text-[var(--status-closed)] font-semibold ml-1">
            <Flame className="h-3 w-3" />
            More
          </span>
        </div>
      </div>

      {/* Scrollable GitHub Commit Heatmap */}
      <div className="overflow-x-auto pb-1">
        <div className="inline-block min-w-full">
          {/* Month labels row */}
          <div className="flex items-center pl-9 mb-1.5 text-[11px] font-mono text-[var(--text-muted)]">
            {HEATMAP_WEEKS.map((week, wIdx) => {
              const firstInMonth = week.find((d) => d.day === 1 && d.inRange);
              const label =
                wIdx === 0
                  ? "Dec"
                  : firstInMonth
                  ? MONTH_NAMES[firstInMonth.monthIndex]
                  : "";
              return (
                <div key={`m-${wIdx}`} className="w-[18px] shrink-0 text-left">
                  {label}
                </div>
              );
            })}
          </div>

          {/* 7-row Grid (Sun–Sat) */}
          <div className="flex gap-2">
            {/* Day of week labels */}
            <div className="grid grid-rows-7 gap-[4px] text-[10px] font-mono text-[var(--text-muted)] pr-1 select-none">
              <span className="h-[14px] leading-[14px]" />
              <span className="h-[14px] leading-[14px]">Mon</span>
              <span className="h-[14px] leading-[14px]" />
              <span className="h-[14px] leading-[14px]">Wed</span>
              <span className="h-[14px] leading-[14px]" />
              <span className="h-[14px] leading-[14px]">Fri</span>
              <span className="h-[14px] leading-[14px]" />
            </div>

            {/* Week columns */}
            <div className="flex gap-[4px]">
              {HEATMAP_WEEKS.map((week, wIdx) => (
                <div key={`w-${wIdx}`} className="grid grid-rows-7 gap-[4px]">
                  {week.map((cell) => {
                    if (!cell.inRange) {
                      return <span key={cell.ymd} className="h-[14px] w-[14px]" />;
                    }
                    const entries = countsByDate[cell.ymd] ?? [];
                    const count = entries.length;
                    const isMilestone =
                      cell.ymd === "2027-02-26" || cell.ymd === "2027-03-24";

                    return (
                      <button
                        key={cell.ymd}
                        type="button"
                        onClick={() => onSelectDate(cell.ymd)}
                        title={
                          count > 0
                            ? `${cell.ymd}: ${count} logged (${entries
                                .map((e) => e.title)
                                .join(", ")})`
                            : `${cell.ymd}: No contributions — click to log`
                        }
                        aria-label={`${cell.ymd}: ${count} contributions`}
                        className={cn(
                          "h-[14px] w-[14px] rounded-[3px] border transition-transform duration-100 hover:scale-125 cursor-pointer",
                          count >= 3
                            ? "bg-[var(--status-closed)] border-[var(--status-closed)]"
                            : count === 2
                            ? "bg-[#FA5252] border-[#FA5252]"
                            : count === 1
                            ? "bg-[#FF6B6B] border-[#E03131]"
                            : isMilestone
                            ? "bg-[var(--surface-subtle)] border-[var(--deadline)]"
                            : "bg-[var(--surface-subtle)] border-[var(--border)] hover:border-[var(--primary)]"
                        )}
                      />
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Card>
  );
}
