"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Calendar } from "lucide-react";
import { ScrambleText } from "@/components/shared/ScrambleText";
import { daysUntil } from "@/lib/utils";

const SEASON_STAGES = [
  { label: "Prep & Git", date: "Jan 2027", pct: 8 },
  { label: "Orgs Announced", date: "Feb 26", pct: 28 },
  { label: "Proposal Window", date: "Mar 24 – Apr 8", pct: 52 },
  { label: "Bonding", date: "May", pct: 74 },
  { label: "Coding Period", date: "Jun – Aug", pct: 95 },
];

export function SeasonTimeline({
  studentName,
  targetYear,
}: {
  studentName?: string;
  targetYear: number;
}) {
  const daysToProposal = daysUntil("2027-04-08");
  // Position "You are here" marker along the season (Jan 1 -> 12%)
  const todayPct = 14;

  return (
    <section
      aria-label="GSoC season timeline"
      className="relative overflow-hidden rounded-[12px] border border-[var(--border)] bg-[var(--navy)] text-[var(--on-navy)] p-6 sm:p-8 shadow-[var(--shadow-md)]"
    >
      {/* Industrial orange corner markers inspired by labs.chaingpt.org */}
      <span aria-hidden="true" className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[var(--primary)]" />
      <span aria-hidden="true" className="absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[var(--primary)]" />
      <span aria-hidden="true" className="absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[var(--primary)]" />
      <span aria-hidden="true" className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[var(--primary)]" />
      {/* Lightweight geometric orbital graphic (pure CSS transform, zero WebGL overhead) */}
      <svg
        aria-hidden="true"
        viewBox="0 0 240 240"
        className="pointer-events-none hidden md:block absolute -right-10 -top-10 h-60 w-60 opacity-20 animate-orbit-slow"
      >
        <circle
          cx="120"
          cy="120"
          r="96"
          fill="none"
          stroke="currentColor"
          strokeWidth="1"
          strokeDasharray="6 6"
        />
        <circle
          cx="120"
          cy="120"
          r="64"
          fill="none"
          stroke="var(--primary)"
          strokeWidth="1.5"
          strokeDasharray="12 8"
        />
        <circle cx="216" cy="120" r="4" fill="var(--deadline)" />
        <circle cx="120" cy="56" r="3" fill="var(--primary)" />
      </svg>

      <div className="relative z-10 flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
        <div>
          <div className="inline-flex items-center gap-2 rounded-[6px] bg-[var(--deadline)] text-[var(--on-deadline)] px-2.5 py-1 text-xs font-mono font-semibold mb-3">
            <Calendar className="h-3.5 w-3.5" />
            <span>
              GSoC {targetYear} · {daysToProposal} days to proposal deadline
            </span>
          </div>
          <h1 className="text-[40px] sm:text-[52px] font-bold leading-[1.04] tracking-tight text-[var(--on-navy)]">
            <ScrambleText
              text={studentName ? `${studentName}, your season` : "The GSoC season"}
            />
          </h1>
          <p className="text-base text-[var(--on-navy-muted)] mt-2 max-w-[54ch]">
            Track where the program stands today, complete your next weekly action, and keep every
            pull request moving toward a merged proposal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <Link
            href="/proposal"
            className="inline-flex items-center justify-center gap-2 h-11 px-5 rounded-[8px] bg-[var(--primary)] text-[var(--on-primary)] text-sm font-semibold hover:bg-[var(--primary-hover)] transition-transform duration-100 active:scale-[0.98]"
          >
            Open proposal writer
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            href="/organizations"
            className="inline-flex items-center justify-center gap-2 h-11 px-4 rounded-[8px] border border-[var(--on-navy-muted)]/30 text-[var(--on-navy)] text-sm font-medium hover:bg-white/10 transition-colors duration-100"
          >
            Explore organizations
          </Link>
        </div>
      </div>

      {/* Season Timeline Track */}
      <div className="relative pt-8 pb-2">
        {/* Background track */}
        <div className="relative h-1.5 w-full rounded-full bg-white/15">
          {/* Animated drawing progress line (700ms once) */}
          <div
            className="h-full rounded-full bg-[var(--primary)] animate-season-line"
            style={{ width: `${todayPct}%` }}
          />

          {/* Marigold "You are here" marker */}
          <div
            className="absolute -top-8 -translate-x-1/2 animate-season-marker flex flex-col items-center"
            style={{ left: `${todayPct}%` }}
          >
            <span className="px-2 py-0.5 rounded-[6px] bg-[var(--deadline)] text-[var(--on-deadline)] text-[11px] font-mono font-semibold whitespace-nowrap">
              You are here
            </span>
            <span className="mt-1.5 h-3.5 w-3.5 rounded-full bg-[var(--deadline)] border-2 border-[var(--navy)]" />
          </div>
        </div>

        {/* Stage milestones */}
        <div className="grid grid-cols-2 sm:grid-cols-5 gap-3 mt-5">
          {SEASON_STAGES.map((stage) => (
            <div key={stage.label} className="text-xs">
              <p className="font-semibold text-[var(--on-navy)]">{stage.label}</p>
              <p className="font-mono text-[11px] text-[var(--on-navy-muted)] mt-0.5">
                {stage.date}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
