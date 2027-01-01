"use client";

import React from "react";
import { AlertCircle, CheckCircle2, ArrowRight } from "lucide-react";
import { Card, Badge } from "@/components/ui/Primitives";
import type { ReadinessBreakdown } from "@/types";

export function ReadinessCard({ readiness }: { readiness: ReadinessBreakdown }) {
  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (readiness.score / 100) * circumference;

  const bandTone =
    readiness.band === "Ready to apply"
      ? "success"
      : readiness.band === "Candidate"
      ? "brand"
      : readiness.band === "Contributor"
      ? "info"
      : "merged";

  return (
    <Card className="p-5 flex flex-col justify-between">
      <div>
        <div className="flex items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)] font-mono">
              Readiness Score
            </p>
            <div className="mt-1.5">
              <Badge tone={bandTone}>{readiness.band}</Badge>
            </div>
          </div>

          <div className="relative h-24 w-24 shrink-0 flex items-center justify-center">
            <svg className="h-24 w-24 -rotate-90" viewBox="0 0 96 96" aria-hidden="true">
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="var(--surface-subtle)"
                strokeWidth="8"
              />
              <circle
                cx="48"
                cy="48"
                r={radius}
                fill="none"
                stroke="var(--primary)"
                strokeWidth="8"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-[stroke-dashoffset] duration-500 ease-out"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold tabular-nums leading-none">
                {readiness.score}
              </span>
              <span className="text-[11px] font-mono text-[var(--text-muted)] tabular-nums">
                / 100
              </span>
            </div>
          </div>
        </div>

        {/* Category breakdown */}
        <div className="space-y-2 mb-4">
          {readiness.categories.map((cat) => {
            const pct = Math.round((cat.score / cat.max) * 100);
            return (
              <div key={cat.label} className="text-xs">
                <div className="flex justify-between text-[var(--text-muted)] mb-1">
                  <span>{cat.label}</span>
                  <span className="font-mono tabular-nums">
                    {cat.score}/{cat.max}
                  </span>
                </div>
                <div className="h-1.5 rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                  <div
                    className="h-full rounded-full bg-[var(--primary)] transition-transform duration-300 origin-left"
                    style={{ transform: `scaleX(${pct / 100})` }}
                  />
                </div>
              </div>
            );
          })}
        </div>

        {/* Strong & Needs Work */}
        <div className="space-y-2.5 text-xs border-t border-[var(--border)] pt-3">
          {readiness.strong.length > 0 && (
            <div>
              <p className="font-semibold uppercase tracking-wider text-[var(--status-open)] mb-1">
                Strong
              </p>
              <ul className="space-y-1 text-[var(--text)]">
                {readiness.strong.map((s) => (
                  <li key={s} className="flex items-start gap-1.5">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-open)] shrink-0 mt-0.5" />
                    <span>{s}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {readiness.needsWork.length > 0 && (
            <div>
              <p className="font-semibold uppercase tracking-wider text-[var(--status-closed)] mb-1">
                Needs work
              </p>
              <ul className="space-y-1 text-[var(--text-muted)]">
                {readiness.needsWork.map((w) => (
                  <li key={w} className="flex items-start gap-1.5">
                    <AlertCircle className="h-3.5 w-3.5 text-[var(--status-closed)] shrink-0 mt-0.5" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 rounded-[10px] bg-[var(--brand-soft)] border border-[var(--primary)]/20 p-3">
        <p className="text-xs font-semibold text-[var(--primary)] flex items-center gap-1.5 mb-1">
          <ArrowRight className="h-3.5 w-3.5" />
          Next step
        </p>
        <p className="text-xs text-[var(--text)] leading-relaxed">{readiness.nextStep}</p>
      </div>
    </Card>
  );
}
