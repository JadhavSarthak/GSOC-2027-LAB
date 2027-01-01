"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  Check,
  ExternalLink,
  GitMerge,
  GitPullRequest,
  Building2,
  Plus,
  RefreshCw,
  AlertTriangle,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, Button, Badge } from "@/components/ui/Primitives";
import { SeasonTimeline } from "@/components/dashboard/SeasonTimeline";
import { ReadinessCard } from "@/components/dashboard/ReadinessCard";
import { usePrepHubStore } from "@/lib/store";
import { calculateReadiness } from "@/lib/readiness";
import {
  fetchOrganizationsWithCache,
  getCachedOrganizations,
} from "@/lib/orgCache";
import { cn } from "@/lib/utils";
import type { ContributionType, Organization } from "@/types";

const DailyMediaSpotlight = dynamic(
  () =>
    import("@/components/shared/DailyMediaSpotlight").then(
      (m) => m.DailyMediaSpotlight
    ),
  {
    ssr: false,
    loading: () => (
      <Card className="p-5">
        <div className="h-5 w-40 rounded bg-[var(--surface-subtle)] mb-3" />
        <div className="h-24 rounded-[10px] bg-[var(--surface-subtle)]" />
      </Card>
    ),
  }
);

const WEEK_TITLES: Record<number, string> = {
  1: "Week 1 — Foundations",
  2: "Week 2 — First contribution",
  3: "Week 3 — Organization shortlist",
  4: "Week 4 — Proposal",
};

const TYPE_LABELS: Record<ContributionType, string> = {
  issue: "Issue",
  "pull-request": "Open PR",
  "merged-pr": "Merged PR",
  documentation: "Docs",
  "mentor-talk": "Mentor",
  "community-join": "Community",
};

export default function DashboardPage() {
  const {
    profile,
    savedOrgIds,
    roadmap,
    contributions,
    proposalSections,
    toggleRoadmapTask,
    toggleContributionStatus,
  } = usePrepHubStore();

  const [selectedWeek, setSelectedWeek] = useState<number>(1);
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [orgsLoading, setOrgsLoading] = useState<boolean>(true);
  const [orgsError, setOrgsError] = useState<string | null>(null);
  const [justMergedId, setJustMergedId] = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    const cached = getCachedOrganizations();
    if (cached) {
      setOrgs(cached);
      setOrgsLoading(false);
    }
    fetchOrganizationsWithCache()
      .then((data) => {
        if (!active) return;
        setOrgs(data);
        setOrgsError(null);
        setOrgsLoading(false);
      })
      .catch((err) => {
        if (!active) return;
        if (!cached || cached.length === 0) {
          setOrgsError(
            err instanceof Error ? err.message : "Could not load organizations."
          );
        }
        setOrgsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const readiness = useMemo(
    () =>
      calculateReadiness(
        profile,
        contributions,
        roadmap,
        savedOrgIds,
        proposalSections
      ),
    [profile, contributions, roadmap, savedOrgIds, proposalSections]
  );

  const completedCount = roadmap.filter((t) => t.completed).length;
  const roadmapPct = roadmap.length
    ? Math.round((completedCount / roadmap.length) * 100)
    : 0;
  const weekTasks = roadmap.filter((t) => t.week === selectedWeek);
  const savedOrgs = useMemo(
    () => orgs.filter((o) => savedOrgIds.includes(o.id)),
    [orgs, savedOrgIds]
  );

  const getOrgName = (id: string) =>
    orgs.find((o) => o.id === id)?.name ?? id;

  const handleToggleContribution = (id: string) => {
    setJustMergedId(id);
    toggleContributionStatus(id);
    setTimeout(() => setJustMergedId(null), 450);
  };

  return (
    <AppShell>
      <div className="space-y-6">
        {/* Deep Navy Header Band with Animated Season Timeline */}
        <SeasonTimeline
          studentName={profile?.name}
          targetYear={profile?.targetYear ?? 2027}
        />

        {/* Varied Layout: Wide Main Column (8) + Narrow Side Rail (4) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* WIDE MAIN COLUMN */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Next Actions (4-Week Roadmap) */}
            <Card className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-xl font-bold">Next actions</h2>
                  <p className="text-sm text-[var(--text-muted)]">
                    {completedCount} of {roadmap.length} weekly tasks complete ({roadmapPct}%)
                  </p>
                </div>

                {/* Week Switcher */}
                <div className="flex flex-wrap gap-1.5" role="tablist" aria-label="Roadmap weeks">
                  {[1, 2, 3, 4].map((w) => {
                    const tasksInWeek = roadmap.filter((t) => t.week === w);
                    const doneInWeek = tasksInWeek.filter((t) => t.completed).length;
                    const active = selectedWeek === w;
                    return (
                      <button
                        key={w}
                        type="button"
                        role="tab"
                        aria-selected={active}
                        onClick={() => setSelectedWeek(w)}
                        className={cn(
                          "h-9 px-3 rounded-[8px] text-xs font-medium border transition-colors duration-100 active:scale-[0.98] cursor-pointer flex items-center gap-1.5",
                          active
                            ? "border-[var(--primary)] bg-[var(--primary)] text-[var(--on-primary)]"
                            : "border-[var(--border-control)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)]"
                        )}
                      >
                        <span>W{w}</span>
                        <span className="font-mono tabular-nums opacity-85">
                          {doneInWeek}/{tasksInWeek.length}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="h-1.5 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden mb-5">
                <div
                  className="h-full bg-[var(--primary)] transition-transform duration-300 origin-left"
                  style={{ transform: `scaleX(${roadmapPct / 100})` }}
                />
              </div>

              <h3 className="text-sm font-semibold text-[var(--text)] mb-3">
                {WEEK_TITLES[selectedWeek]}
              </h3>

              {/* Flat interactive rows */}
              <div className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-[12px] overflow-hidden">
                {weekTasks.map((task) => (
                  <button
                    key={task.id}
                    type="button"
                    onClick={() => toggleRoadmapTask(task.id)}
                    className={cn(
                      "w-full text-left flex items-start gap-3 p-3.5 transition-colors duration-100 active:scale-[0.995] cursor-pointer",
                      task.completed
                        ? "bg-[var(--surface-subtle)]/60"
                        : "bg-[var(--surface)] hover:bg-[var(--surface-subtle)]"
                    )}
                  >
                    <span
                      className={cn(
                        "mt-0.5 h-5 w-5 rounded-[6px] border flex items-center justify-center shrink-0 transition-colors duration-150",
                        task.completed
                          ? "bg-[var(--status-merged)] border-[var(--status-merged)] text-[var(--on-primary)] animate-check-pop"
                          : "border-[var(--border-control)] bg-[var(--surface)]"
                      )}
                    >
                      {task.completed && <Check className="h-3.5 w-3.5" />}
                    </span>
                    <div className="min-w-0 flex-1">
                      <p
                        className={cn(
                          "text-sm font-medium",
                          task.completed && "line-through text-[var(--text-muted)]"
                        )}
                      >
                        {task.title}
                      </p>
                      <p className="text-xs text-[var(--text-muted)] mt-0.5">
                        {task.description}
                      </p>
                    </div>
                    <Badge tone="neutral" className="shrink-0 capitalize">
                      {task.category}
                    </Badge>
                  </button>
                ))}
              </div>
            </Card>

            {/* 2. PR & Issue Table */}
            <Card className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-xl font-bold">PR &amp; issue log</h2>
                  <p className="text-sm text-[var(--text-muted)]">
                    Track open issues, pull requests, and mentor conversations.
                  </p>
                </div>
                <Link href="/tracker">
                  <Button size="sm">
                    <Plus className="h-3.5 w-3.5" />
                    Log PR or issue
                  </Button>
                </Link>
              </div>

              {contributions.length === 0 ? (
                <div className="rounded-[12px] border border-dashed border-[var(--border)] p-8 text-center">
                  <p className="text-sm font-medium mb-1">No PRs or issues logged yet</p>
                  <p className="text-xs text-[var(--text-muted)] mb-4">
                    Log your first documentation fix, issue comment, or pull request.
                  </p>
                  <Link href="/tracker">
                    <Button variant="secondary" size="sm">
                      Add first entry
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="overflow-x-auto border border-[var(--border)] rounded-[12px]">
                  <table className="w-full text-left text-sm border-collapse">
                    <thead>
                      <tr className="border-b border-[var(--border)] bg-[var(--surface-subtle)] text-xs font-mono uppercase text-[var(--text-muted)]">
                        <th className="py-2.5 px-3 font-semibold">Item</th>
                        <th className="py-2.5 px-3 font-semibold">Org</th>
                        <th className="py-2.5 px-3 font-semibold">Status</th>
                        <th className="py-2.5 px-3 font-semibold">Date</th>
                        <th className="py-2.5 px-3 font-semibold text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--border)]">
                      {contributions.slice(0, 6).map((c) => {
                        const isMergedOrDone =
                          c.type === "merged-pr" || c.status === "completed";
                        const isAnimating = justMergedId === c.id;
                        return (
                          <tr
                            key={c.id}
                            className="bg-[var(--surface)] hover:bg-[var(--surface-subtle)]/70 transition-colors duration-100"
                          >
                            <td className="py-3 px-3 min-w-[200px]">
                              <div className="flex items-center gap-2">
                                <span className="font-medium text-[var(--text)] line-clamp-1">
                                  {c.title}
                                </span>
                                {c.url && (
                                  <a
                                    href={c.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    aria-label={`Open ${c.title}`}
                                    className="text-[var(--primary)] hover:underline shrink-0"
                                  >
                                    <ExternalLink className="h-3.5 w-3.5" />
                                  </a>
                                )}
                              </div>
                              <span className="text-xs text-[var(--text-muted)]">
                                {TYPE_LABELS[c.type]}
                              </span>
                            </td>
                            <td className="py-3 px-3 text-xs font-medium whitespace-nowrap">
                              {getOrgName(c.organizationId)}
                            </td>
                            <td className="py-3 px-3 whitespace-nowrap">
                              {isMergedOrDone ? (
                                <Badge
                                  tone="merged"
                                  className={cn(isAnimating && "animate-check-pop")}
                                >
                                  <GitMerge className="h-3 w-3" />
                                  <span>
                                    {c.type === "merged-pr" ? "Merged" : "Completed"}
                                  </span>
                                </Badge>
                              ) : (
                                <Badge tone="success">
                                  <GitPullRequest className="h-3 w-3" />
                                  <span>Open</span>
                                </Badge>
                              )}
                            </td>
                            <td className="py-3 px-3 text-xs font-mono tabular-nums text-[var(--text-muted)] whitespace-nowrap">
                              {c.date}
                            </td>
                            <td className="py-3 px-3 text-right whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => handleToggleContribution(c.id)}
                                className="text-xs font-medium text-[var(--primary)] hover:underline cursor-pointer"
                              >
                                {isMergedOrDone ? "Reopen" : "Mark done"}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </Card>
          </div>

          {/* NARROW SIDE RAIL */}
          <aside className="lg:col-span-4 space-y-6">
            {/* 1. Readiness Score Panel */}
            <ReadinessCard readiness={readiness} />

            {/* 2. Shortlisted Organizations */}
            <Card className="p-5">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Building2 className="h-4 w-4 text-[var(--primary)]" />
                  <h2 className="text-base font-bold">Shortlisted orgs</h2>
                  <Badge tone="brand" className="font-mono tabular-nums">
                    {savedOrgIds.length}
                  </Badge>
                </div>
                <Link
                  href="/organizations"
                  className="text-xs font-semibold text-[var(--primary)] hover:underline"
                >
                  Browse all
                </Link>
              </div>

              {orgsLoading ? (
                <div className="space-y-2.5" aria-busy="true">
                  <div className="h-12 rounded-[10px] bg-[var(--surface-subtle)]" />
                  <div className="h-12 rounded-[10px] bg-[var(--surface-subtle)]" />
                </div>
              ) : orgsError ? (
                <div className="rounded-[10px] border border-[var(--status-closed)]/30 bg-[var(--danger-soft)] p-3 text-xs">
                  <p className="font-semibold text-[var(--status-closed)] flex items-center gap-1.5 mb-1">
                    <AlertTriangle className="h-3.5 w-3.5" />
                    {orgsError}
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setOrgsLoading(true);
                      fetchOrganizationsWithCache(true)
                        .then((d) => {
                          setOrgs(d);
                          setOrgsError(null);
                          setOrgsLoading(false);
                        })
                        .catch(() => setOrgsLoading(false));
                    }}
                    className="inline-flex items-center gap-1 font-semibold text-[var(--primary)] hover:underline cursor-pointer"
                  >
                    <RefreshCw className="h-3 w-3" />
                    Retry
                  </button>
                </div>
              ) : savedOrgs.length === 0 ? (
                <div className="rounded-[10px] border border-dashed border-[var(--border)] p-4 text-center">
                  <p className="text-xs text-[var(--text-muted)] mb-2.5">
                    No organizations shortlisted yet.
                  </p>
                  <Link href="/organizations">
                    <Button variant="secondary" size="sm">
                      Shortlist organizations
                    </Button>
                  </Link>
                </div>
              ) : (
                <div className="divide-y divide-[var(--border)] border border-[var(--border)] rounded-[10px] overflow-hidden">
                  {savedOrgs.map((org) => (
                    <div
                      key={org.id}
                      className="flex items-center justify-between gap-2.5 p-2.5 bg-[var(--surface)] hover:bg-[var(--surface-subtle)] transition-colors duration-100"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        {org.imageUrl ? (
                          <div
                            className="h-8 w-8 rounded-[6px] border border-[var(--border)] p-1 flex items-center justify-center shrink-0"
                            style={{ backgroundColor: org.imageBgColor || "#ffffff" }}
                          >
                            <img
                              src={org.imageUrl}
                              alt={`${org.name} logo`}
                              className="h-full w-full object-contain"
                              loading="lazy"
                            />
                          </div>
                        ) : (
                          <div className="h-8 w-8 rounded-[6px] bg-[var(--brand-soft)] text-[var(--primary)] text-xs font-bold flex items-center justify-center shrink-0">
                            {org.name.slice(0, 2).toUpperCase()}
                          </div>
                        )}
                        <div className="min-w-0">
                          <p className="text-sm font-semibold truncate">{org.name}</p>
                          <p className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                            {org.website.replace(/^https?:\/\//, "")}
                          </p>
                        </div>
                      </div>
                      <a
                        href={org.website}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={`Open ${org.name} dev website`}
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] text-[var(--text-muted)] hover:text-[var(--primary)] shrink-0"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    </div>
                  ))}
                </div>
              )}
            </Card>

            {/* 3. Lazy-loaded Daily Watch & Listen */}
            <DailyMediaSpotlight />
          </aside>
        </div>
      </div>
    </AppShell>
  );
}
