"use client";

import React, { useEffect, useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Plus,
  ExternalLink,
  Trash2,
  CheckCircle2,
  Clock,
  X,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, Button, Badge } from "@/components/ui/Primitives";
import { TrackerActivityCalendar } from "@/components/tracker/TrackerActivityCalendar";
import { usePrepHubStore } from "@/lib/store";
import { useToast } from "@/components/shared/ThemeProvider";
import { fetchOrganizationsWithCache, getCachedOrganizations } from "@/lib/orgCache";
import type {
  ContributionStatus,
  ContributionType,
  Organization,
} from "@/types";

const TYPE_LABELS: Record<ContributionType, string> = {
  issue: "Issue commented on",
  "pull-request": "Pull request opened",
  "merged-pr": "Pull request merged",
  documentation: "Documentation contribution",
  "mentor-talk": "Mentor conversation",
  "community-join": "Community join",
};

export default function TrackerPage() {
  const {
    contributions,
    addContribution,
    toggleContributionStatus,
    deleteContribution,
  } = usePrepHubStore();
  const { showToast } = useToast();

  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [filterOrg, setFilterOrg] = useState<string>("all");
  const [filterStatus, setFilterStatus] = useState<ContributionStatus | "all">("all");

  // Modal form state
  const [orgId, setOrgId] = useState("zulip");
  const [type, setType] = useState<ContributionType>("pull-request");
  const [title, setTitle] = useState("");
  const [url, setUrl] = useState("");
  const [date, setDate] = useState("2027-01-02");
  const [status, setStatus] = useState<ContributionStatus>("completed");

  useEffect(() => {
    const cached = getCachedOrganizations();
    if (cached && cached.length > 0) {
      setOrgs(cached);
    }
    fetchOrganizationsWithCache()
      .then((data) => setOrgs(data))
      .catch(() => {});
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsModalOpen(false);
    };
    if (isModalOpen) {
      window.addEventListener("keydown", onKeyDown);
    }
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [isModalOpen]);

  const filtered = useMemo(() => {
    return contributions.filter((c) => {
      if (filterOrg !== "all" && c.organizationId !== filterOrg) return false;
      if (filterStatus !== "all" && c.status !== filterStatus) return false;
      return true;
    });
  }, [contributions, filterOrg, filterStatus]);

  const counts = useMemo(() => {
    return {
      total: contributions.length,
      merged: contributions.filter((c) => c.type === "merged-pr").length,
      mentors: contributions.filter((c) => c.type === "mentor-talk").length,
      pending: contributions.filter((c) => c.status === "pending").length,
    };
  }, [contributions]);

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    addContribution({
      organizationId: orgId,
      type,
      title: title.trim(),
      url: url.trim() || "https://github.com",
      date,
      status,
    });
    setTitle("");
    setUrl("");
    setIsModalOpen(false);
    showToast("Contribution logged and calendar updated.", "success");
  };

  const handleCalendarDateClick = (ymd: string) => {
    setDate(ymd);
    setIsModalOpen(true);
  };

  const getOrgName = (id: string) =>
    orgs.find((o) => o.id === id)?.name ?? id;

  return (
    <AppShell>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6"
      >
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-[28px] font-bold">Contribution tracker</h1>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Log issues, pull requests, and commits — dates light up red on your GSoC 2027
              activity calendar.
            </p>
          </div>
          <Button onClick={() => setIsModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add contribution
          </Button>
        </div>

        {/* Summary counts */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <Card className="p-4">
            <p className="text-xs font-mono text-[var(--text-muted)] uppercase">Total logged</p>
            <p className="text-2xl font-bold tabular-nums mt-1">{counts.total}</p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-mono text-[var(--text-muted)] uppercase">Merged PRs</p>
            <p className="text-2xl font-bold tabular-nums text-[var(--status-merged)] mt-1">
              {counts.merged}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-mono text-[var(--text-muted)] uppercase">Mentor talks</p>
            <p className="text-2xl font-bold tabular-nums text-[var(--primary)] mt-1">
              {counts.mentors}
            </p>
          </Card>
          <Card className="p-4">
            <p className="text-xs font-mono text-[var(--text-muted)] uppercase">Pending</p>
            <p className="text-2xl font-bold tabular-nums text-[var(--status-open)] mt-1">
              {counts.pending}
            </p>
          </Card>
        </div>

        {/* Filters */}
        <div className="flex flex-wrap gap-3">
          <select
            value={filterOrg}
            onChange={(e) => setFilterOrg(e.target.value)}
            aria-label="Filter by organization"
            className="h-10 px-3 rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] text-sm"
          >
            <option value="all">All organizations</option>
            {orgs.map((o) => (
              <option key={o.id} value={o.id}>
                {o.name}
              </option>
            ))}
          </select>

          <select
            value={filterStatus}
            onChange={(e) =>
              setFilterStatus(e.target.value as ContributionStatus | "all")
            }
            aria-label="Filter by status"
            className="h-10 px-3 rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] text-sm"
          >
            <option value="all">All statuses</option>
            <option value="completed">Completed</option>
            <option value="pending">Pending</option>
          </select>
        </div>

        {/* Timeline */}
        {filtered.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-base font-medium mb-1">No contributions logged yet</p>
            <p className="text-sm text-[var(--text-muted)] mb-5">
              Start by logging a community introduction, issue comment, or documentation fix.
            </p>
            <Button onClick={() => setIsModalOpen(true)}>Add contribution</Button>
          </Card>
        ) : (
          <div className="space-y-3">
            {filtered.map((item, idx) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.2,
                  delay: Math.min(idx * 0.03, 0.18),
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <Card className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge tone="brand">{getOrgName(item.organizationId)}</Badge>
                      <Badge tone="neutral">{TYPE_LABELS[item.type]}</Badge>
                      <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                        {item.date}
                      </span>
                    </div>
                    <p className="text-sm font-semibold text-[var(--text)]">{item.title}</p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => toggleContributionStatus(item.id)}
                      className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg)] text-xs font-medium cursor-pointer hover:bg-[var(--surface-subtle)]"
                    >
                      {item.status === "completed" ? (
                        <>
                          <CheckCircle2 className="h-3.5 w-3.5 text-[var(--status-merged)]" />
                          <span>Completed</span>
                        </>
                      ) : (
                        <>
                          <Clock className="h-3.5 w-3.5 text-[var(--status-open)]" />
                          <span>Pending</span>
                        </>
                      )}
                    </button>

                    {item.url && (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noreferrer"
                        aria-label="Open link"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border-control)] text-[var(--text-muted)] hover:text-[var(--text)]"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                      </a>
                    )}

                    <button
                      type="button"
                      onClick={() => {
                        deleteContribution(item.id);
                        showToast("Contribution removed.", "info");
                      }}
                      aria-label="Delete contribution"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-[var(--border-control)] text-[var(--text-muted)] hover:text-[var(--status-closed)] cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        )}

        {/* GitHub-Style Commit Chart at bottom (through March 2027) */}
        <TrackerActivityCalendar
          contributions={contributions}
          onSelectDate={handleCalendarDateClick}
        />
      </motion.div>

      {/* Add Contribution Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--scrim)] p-4"
            onClick={() => setIsModalOpen(false)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 8 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 8 }}
              transition={{ duration: 0.18, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[560px] rounded-[16px] border border-[var(--border)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-5">
                <h2 className="text-lg font-bold">Log contribution</h2>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  aria-label="Close modal"
                  className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--text)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleAdd} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-org" className="block text-sm font-medium mb-1">
                      Organization
                    </label>
                    <select
                      id="c-org"
                      value={orgId}
                      onChange={(e) => setOrgId(e.target.value)}
                      className="w-full h-11 px-3 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg)] text-sm"
                    >
                      {orgs.length === 0 ? (
                        <option value="zulip">Zulip</option>
                      ) : (
                        orgs.map((o) => (
                          <option key={o.id} value={o.id}>
                            {o.name}
                          </option>
                        ))
                      )}
                    </select>
                  </div>

                  <div>
                    <label htmlFor="c-type" className="block text-sm font-medium mb-1">
                      Type
                    </label>
                    <select
                      id="c-type"
                      value={type}
                      onChange={(e) => setType(e.target.value as ContributionType)}
                      className="w-full h-11 px-3 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg)] text-sm"
                    >
                      {(Object.keys(TYPE_LABELS) as ContributionType[]).map((k) => (
                        <option key={k} value={k}>
                          {TYPE_LABELS[k]}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label htmlFor="c-title" className="block text-sm font-medium mb-1">
                    Title or summary
                  </label>
                  <input
                    id="c-title"
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g., Fix pagination bug in user API"
                    className="w-full h-11 px-3 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg)] text-sm"
                  />
                </div>

                <div>
                  <label htmlFor="c-url" className="block text-sm font-medium mb-1">
                    Link (PR, issue, or chat thread)
                  </label>
                  <input
                    id="c-url"
                    type="url"
                    value={url}
                    onChange={(e) => setUrl(e.target.value)}
                    placeholder="https://github.com/..."
                    className="w-full h-11 px-3 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg)] text-sm font-mono"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="c-date" className="block text-sm font-medium mb-1">
                      Date
                    </label>
                    <input
                      id="c-date"
                      type="date"
                      value={date}
                      onChange={(e) => setDate(e.target.value)}
                      className="w-full h-11 px-3 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg)] text-sm font-mono"
                    />
                  </div>
                  <div>
                    <label htmlFor="c-status" className="block text-sm font-medium mb-1">
                      Status
                    </label>
                    <select
                      id="c-status"
                      value={status}
                      onChange={(e) => setStatus(e.target.value as ContributionStatus)}
                      className="w-full h-11 px-3 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg)] text-sm"
                    >
                      <option value="completed">Completed</option>
                      <option value="pending">Pending</option>
                    </select>
                  </div>
                </div>

                <div className="flex justify-end gap-2 pt-3 border-t border-[var(--border)]">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={() => setIsModalOpen(false)}
                  >
                    Cancel
                  </Button>
                  <Button type="submit">Save entry</Button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </AppShell>
  );
}
