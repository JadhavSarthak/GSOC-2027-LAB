"use client";

import React, { useMemo } from "react";
import { Calendar as CalendarIcon, Flame } from "lucide-react";
import { Card, Badge } from "@/components/ui/Primitives";
import type { Contribution } from "@/types";
import { cn } from "@/lib/utils";

const MONTHS = [
  { name: "Jan 2027", year: 2027, month: 0, days: 31 },
  { name: "Feb 2027", year: 2027, month: 1, days: 28 },
  { name: "Mar 2027", year: 2027, month: 2, days: 31 },
];

const KEY_DATES: Record<string, string> = {
  "2027-02-26": "GSoC Orgs Announced",
  "2027-03-24": "Contributor Applications Open",
};

function formatYmd(year: number, monthIndex: number, day: number): string {
  const m = String(monthIndex + 1).padStart(2, "0");
  const d = String(day).padStart(2, "0");
  return `${year}-${m}-${d}`;
}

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

  const activeDaysCount = Object.keys(countsByDate).length;

  return (
    <Card className="p-5 sm:p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge tone="brand">
              <CalendarIcon className="h-3 w-3" />
              Jan – Mar 2027
            </Badge>
            <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
              {activeDaysCount} active {activeDaysCount === 1 ? "day" : "days"}
            </span>
          </div>
          <h2 className="text-lg font-bold">
            GSoC 2027 Activity Calendar (through March 2027)
          </h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Days turn <strong className="text-[var(--status-closed)]">red</strong> when you log an
            issue, PR, or commit. Click any day cell to log activity on that date.
          </p>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-2 text-[11px] font-mono text-[var(--text-muted)] shrink-0">
          <span>Idle</span>
          <span className="h-3.5 w-3.5 rounded-[3px] border border-[var(--border)] bg-[var(--surface-subtle)]" />
          <span className="h-3.5 w-3.5 rounded-[3px] bg-[var(--primary)]" title="1 entry" />
          <span
            className="h-3.5 w-3.5 rounded-[3px] bg-[var(--status-closed)]"
            title="2+ entries (high streak)"
          />
          <span className="inline-flex items-center gap-0.5 text-[var(--status-closed)] font-semibold">
            <Flame className="h-3 w-3" />
            Active
          </span>
        </div>
      </div>

      {/* 3-Month GitHub-Style Grid (Jan, Feb, Mar 2027) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {MONTHS.map((m) => {
          const firstDow = new Date(m.year, m.month, 1).getDay(); // 0=Sun
          const blanks = Array.from({ length: firstDow }, (_, i) => i);
          const days = Array.from({ length: m.days }, (_, i) => i + 1);

          return (
            <div
              key={m.name}
              className="rounded-[10px] border border-[var(--border)] bg-[var(--bg)] p-3.5"
            >
              <div className="flex items-center justify-between mb-2.5">
                <span className="text-xs font-mono font-bold uppercase text-[var(--text)]">
                  {m.name}
                </span>
                <span className="text-[10px] font-mono text-[var(--text-muted)]">
                  S M T W T F S
                </span>
              </div>

              <div className="grid grid-cols-7 gap-1.5">
                {blanks.map((b) => (
                  <span key={`b-${b}`} className="aspect-square" aria-hidden="true" />
                ))}

                {days.map((day) => {
                  const ymd = formatYmd(m.year, m.month, day);
                  const entries = countsByDate[ymd] ?? [];
                  const count = entries.length;
                  const milestone = KEY_DATES[ymd];

                  return (
                    <button
                      key={ymd}
                      type="button"
                      onClick={() => onSelectDate(ymd)}
                      title={
                        count > 0
                          ? `${ymd}: ${count} logged (${entries.map((e) => e.title).join(", ")})`
                          : milestone
                          ? `${ymd}: ${milestone} — click to log`
                          : `${ymd} — click to log`
                      }
                      aria-label={`Log activity for ${ymd}${count > 0 ? `, ${count} entries` : ""}`}
                      className={cn(
                        "aspect-square rounded-[3px] text-[10px] font-mono flex items-center justify-center transition-transform duration-100 hover:scale-110 cursor-pointer border",
                        count >= 2
                          ? "bg-[var(--status-closed)] border-[var(--status-closed)] text-white font-bold"
                          : count === 1
                          ? "bg-[#E03131] border-[#E03131] text-white font-bold"
                          : milestone
                          ? "bg-[var(--deadline)]/25 border-[var(--deadline)] text-[var(--text)] font-semibold"
                          : "bg-[var(--surface)] border-[var(--border)] text-[var(--text-muted)] hover:border-[var(--primary)]"
                      )}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-4 text-[11px] font-mono text-[var(--text-muted)]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-[2px] bg-[var(--deadline)]/40 border border-[var(--deadline)]" />
          Feb 26: Orgs Announced · Mar 24: Applications Open
        </span>
      </div>
    </Card>
  );
}
