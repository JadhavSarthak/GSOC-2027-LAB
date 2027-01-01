"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import {
  Check,
  Download,
  Copy,
  Calendar,
  FileCheck2,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, Button, Badge } from "@/components/ui/Primitives";
import { PastProposalsSection } from "@/components/shared/PastProposalsSection";
import type { PastProposalExample } from "@/lib/data/pastProposals";
import { usePrepHubStore } from "@/lib/store";
import { exportProposalMarkdown } from "@/lib/proposal";
import { useToast } from "@/components/shared/ThemeProvider";
import { cn, countWords, daysUntil } from "@/lib/utils";

const REVIEW_CHECKLIST = [
  "Linked at least one merged PR or open issue to the target org",
  "Broken down 12-week timeline with midterm & final buffers",
  "Specified exact deliverables and test coverage goals",
  "Shared draft with a mentor at least 10 days before deadline",
];

export default function ProposalPage() {
  const {
    profile,
    proposalSections,
    updateProposalSection,
    toggleProposalSectionComplete,
  } = usePrepHubStore();
  const { showToast } = useToast();

  const [activeId, setActiveId] = useState(proposalSections[0]?.id ?? "title-abstract");
  const [reviewChecks, setReviewChecks] = useState<Record<number, boolean>>({});

  const activeSection =
    proposalSections.find((s) => s.id === activeId) ?? proposalSections[0];

  const completedCount = proposalSections.filter((s) => s.completed).length;
  const completionPct = Math.round(
    (completedCount / Math.max(proposalSections.length, 1)) * 100
  );
  const totalWords = proposalSections.reduce(
    (acc, s) => acc + countWords(s.content),
    0
  );
  const activeWords = countWords(activeSection?.content ?? "");
  const deadlineDays = daysUntil("2027-04-08");

  const handleDownloadMarkdown = () => {
    const md = exportProposalMarkdown(
      proposalSections,
      profile?.name,
      profile?.targetYear
    );
    const blob = new Blob([md], { type: "text/markdown;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `gsoc-proposal-draft.md`;
    a.click();
    URL.revokeObjectURL(url);
    showToast("Exported proposal as Markdown.", "success");
  };

  const handleCopyMarkdown = async () => {
    const md = exportProposalMarkdown(
      proposalSections,
      profile?.name,
      profile?.targetYear
    );
    try {
      await navigator.clipboard.writeText(md);
      showToast("Proposal Markdown copied to clipboard.", "success");
    } catch {
      showToast("Could not copy to clipboard. Use Download Markdown instead.", "info");
    }
  };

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
            <h1 className="text-2xl sm:text-[28px] font-bold">Proposal workspace</h1>
            <p className="text-sm text-[var(--muted)] mt-1">
              {completedCount} of {proposalSections.length} sections marked ready ·{" "}
              <span className="font-mono tabular-nums">{totalWords}</span> total words
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" onClick={handleCopyMarkdown}>
              <Copy className="h-4 w-4" />
              Copy Markdown
            </Button>
            <Button onClick={handleDownloadMarkdown}>
              <Download className="h-4 w-4" />
              Export as Markdown
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left column: Section checklist */}
          <Card className="lg:col-span-3 p-4 space-y-1.5">
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] font-mono px-2 pb-2">
              Sections
            </p>
            {proposalSections.map((sec) => {
              const isActive = sec.id === activeSection?.id;
              const words = countWords(sec.content);
              return (
                <div
                  key={sec.id}
                  className={cn(
                    "flex items-center gap-2 rounded-[8px] px-2.5 py-2 text-sm transition-colors",
                    isActive
                      ? "bg-[var(--brand-soft)] text-[var(--brand)] font-medium"
                      : "hover:bg-[var(--surface-subtle)] text-[var(--ink)]"
                  )}
                >
                  <button
                    type="button"
                    onClick={() => toggleProposalSectionComplete(sec.id)}
                    aria-label={`Mark ${sec.title} complete`}
                    className={cn(
                      "h-4 w-4 rounded border flex items-center justify-center shrink-0 cursor-pointer",
                      sec.completed
                        ? "bg-[var(--status-merged)] border-[var(--status-merged)] text-[var(--on-primary)]"
                        : "border-[var(--border-control)] bg-[var(--surface)]"
                    )}
                  >
                    {sec.completed && <Check className="h-3 w-3" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveId(sec.id)}
                    className="flex-1 text-left truncate cursor-pointer"
                  >
                    {sec.number}. {sec.title}
                  </button>
                  <span className="text-[11px] font-mono text-[var(--muted)] tabular-nums">
                    {words}w
                  </span>
                </div>
              );
            })}
          </Card>

          {/* Main column: Editor */}
          {activeSection && (
            <Card className="lg:col-span-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--line)]">
                <div>
                  <span className="text-xs font-mono text-[var(--muted)]">
                    Section {activeSection.number} of {proposalSections.length}
                  </span>
                  <h2 className="text-xl font-bold">{activeSection.title}</h2>
                </div>
                <Badge tone={activeWords >= activeSection.recommendedWords * 0.6 ? "success" : "neutral"}>
                  <span className="font-mono tabular-nums">
                    {activeWords} / ~{activeSection.recommendedWords} words
                  </span>
                </Badge>
              </div>

              <div className="rounded-[10px] bg-[var(--surface-subtle)] border border-[var(--line)] p-3 text-xs text-[var(--muted)] leading-relaxed">
                <strong className="text-[var(--ink)]">Guidance: </strong>
                {activeSection.guidance}
              </div>

              <div>
                <label htmlFor="section-editor" className="sr-only">
                  {activeSection.title} content
                </label>
                <textarea
                  id="section-editor"
                  rows={12}
                  value={activeSection.content}
                  onChange={(e) =>
                    updateProposalSection(activeSection.id, e.target.value)
                  }
                  placeholder={`Write your ${activeSection.title.toLowerCase()} here...`}
                  className="w-full p-4 rounded-[10px] border border-[var(--border-control)] bg-[var(--bg)] text-sm leading-relaxed resize-y min-h-[260px]"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <button
                  type="button"
                  onClick={() => toggleProposalSectionComplete(activeSection.id)}
                  className="inline-flex items-center gap-2 text-sm font-medium text-[var(--brand)] hover:underline cursor-pointer"
                >
                  <FileCheck2 className="h-4 w-4" />
                  {activeSection.completed
                    ? "Marked as ready (click to unmark)"
                    : "Mark section as ready"}
                </button>
              </div>
            </Card>
          )}

          {/* Right column: Completion, Deadline & Review Checklist */}
          <div className="lg:col-span-3 space-y-4">
            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] font-mono mb-2">
                Completion
              </p>
              <div className="flex items-baseline justify-between mb-2">
                <span className="text-3xl font-bold tabular-nums text-[var(--brand)]">
                  {completionPct}%
                </span>
                <span className="text-xs text-[var(--muted)] tabular-nums">
                  {completedCount}/{proposalSections.length} ready
                </span>
              </div>
              <div className="h-2 w-full rounded-full bg-[var(--surface-subtle)] overflow-hidden">
                <div
                  className="h-full bg-[var(--success)] transition-all duration-200"
                  style={{ width: `${completionPct}%` }}
                />
              </div>
            </Card>

            <Card className="p-5">
              <div className="flex items-center gap-2 mb-3">
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-[6px] bg-[var(--deadline)] text-[var(--on-deadline)]">
                  <Calendar className="h-3.5 w-3.5" />
                </span>
                <p className="text-sm font-semibold">Submission deadline</p>
              </div>
              <span className="inline-block px-2.5 py-1 rounded-[8px] bg-[var(--deadline)] text-[var(--on-deadline)] text-xl font-bold font-mono tabular-nums">
                {deadlineDays} days left
              </span>
              <p className="text-xs text-[var(--text-muted)] mt-2">
                Target: April 8, 2027 (submit 48h early to avoid portal traffic).
              </p>
            </Card>

            <Card className="p-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] font-mono mb-3">
                Review checklist
              </p>
              <div className="space-y-2.5">
                {REVIEW_CHECKLIST.map((item, idx) => (
                  <label
                    key={item}
                    className="flex items-start gap-2.5 text-xs text-[var(--ink)] cursor-pointer leading-relaxed"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean(reviewChecks[idx])}
                      onChange={() =>
                        setReviewChecks((prev) => ({
                          ...prev,
                          [idx]: !prev[idx],
                        }))
                      }
                      className="mt-0.5 h-4 w-4 accent-[var(--brand)] rounded shrink-0"
                    />
                    <span>{item}</span>
                  </label>
                ))}
              </div>
            </Card>
          </div>
        </div>

        {/* Past Accepted Proposals Demo Section at bottom */}
        <PastProposalsSection
          onLoadTemplate={(example: PastProposalExample) => {
            Object.entries(example.sampleSections).forEach(([secId, text]) => {
              updateProposalSection(secId, text);
            });
            showToast(`Loaded "${example.organization}" demo outline into editor.`, "success");
          }}
        />
      </motion.div>
    </AppShell>
  );
}
