"use client";

import React from "react";
import { ExternalLink, FileText, Sparkles } from "lucide-react";
import { Card, Badge, Button } from "@/components/ui/Primitives";
import { PAST_PROPOSALS, type PastProposalExample } from "@/lib/data/pastProposals";

export function PastProposalsSection({
  onLoadTemplate,
}: {
  onLoadTemplate?: (example: PastProposalExample) => void;
}) {
  return (
    <section
      aria-label="Past accepted GSoC proposals"
      className="pt-6 border-t border-[var(--border)] space-y-4"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
        <div>
          <p className="text-xs font-mono uppercase tracking-wider text-[var(--primary)] mb-1">
            [ REAL WINNING EXAMPLES ]
          </p>
          <h2 className="text-xl font-bold">Past Accepted GSoC Proposals (PDF)</h2>
          <p className="text-xs text-[var(--text-muted)] mt-0.5">
            Study real accepted proposals from past GSoC cohorts, or load a sample structure into
            your editor.
          </p>
        </div>
        <a
          href="https://github.com/numfocus/gsoc/blob/master/2025/ideas-list.md"
          target="_blank"
          rel="noreferrer"
          className="inline-flex items-center gap-1 text-xs font-mono font-semibold text-[var(--primary)] hover:underline shrink-0"
        >
          NumFOCUS GSoC Ideas
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {PAST_PROPOSALS.map((prop) => (
          <Card key={prop.id} className="p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-center justify-between gap-2 mb-2.5">
                <Badge tone="brand">{prop.organization}</Badge>
                <span className="text-xs font-mono text-[var(--text-muted)] tabular-nums">
                  GSoC {prop.year}
                </span>
              </div>
              <h3 className="text-sm font-bold text-[var(--text)] mb-1">{prop.title}</h3>
              <p className="text-xs text-[var(--text-muted)] leading-relaxed">
                {prop.summary}
              </p>
              <p className="text-[11px] font-mono text-[var(--text-muted)] mt-2">
                Author: {prop.author}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[var(--border)]">
              <a
                href={prop.pdfUrl}
                target="_blank"
                rel="noreferrer"
                className="flex-1"
              >
                <Button variant="secondary" size="sm" className="w-full">
                  <FileText className="h-3.5 w-3.5" />
                  View PDF
                  <ExternalLink className="h-3 w-3" />
                </Button>
              </a>

              {onLoadTemplate && (
                <Button
                  size="sm"
                  onClick={() => onLoadTemplate(prop)}
                  title="Load this proposal's structure into the editor"
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  Load demo
                </Button>
              )}
            </div>
          </Card>
        ))}
      </div>
    </section>
  );
}
