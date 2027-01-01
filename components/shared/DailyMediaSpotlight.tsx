"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { Youtube, Headphones, ExternalLink, RefreshCw } from "lucide-react";
import { Card, Badge } from "@/components/ui/Primitives";
import { getDailyFeaturedMedia } from "@/lib/media";

export function DailyMediaSpotlight({
  showBrowseLink = true,
}: {
  showBrowseLink?: boolean;
}) {
  const [dayOffset, setDayOffset] = useState(0);
  const { dateLabel, video, podcast } = useMemo(
    () => getDailyFeaturedMedia(dayOffset),
    [dayOffset]
  );

  const items = [
    {
      label: "Today's YouTube Video",
      icon: Youtube,
      item: video,
      cta: "Watch on YouTube",
    },
    {
      label: "Today's Podcast",
      icon: Headphones,
      item: podcast,
      cta: "Listen to episode",
    },
  ];

  return (
    <Card className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-5">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge tone="brand">Daily Picks</Badge>
            <span className="text-xs font-mono text-[var(--muted)]">{dateLabel}</span>
          </div>
          <h2 className="text-lg font-semibold">Today&apos;s watch &amp; listen</h2>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setDayOffset((d) => d + 1)}
            className="inline-flex items-center gap-1.5 h-8 px-2.5 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-xs font-medium text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer transition-colors"
            title="Preview tomorrow's daily rotation"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>{dayOffset === 0 ? "Preview next day" : `Day +${dayOffset}`}</span>
          </button>

          {dayOffset > 0 && (
            <button
              type="button"
              onClick={() => setDayOffset(0)}
              className="text-xs font-medium text-[var(--brand)] hover:underline cursor-pointer"
            >
              Reset to today
            </button>
          )}

          {showBrowseLink && (
            <Link
              href="/resources"
              className="text-xs font-medium text-[var(--brand)] hover:underline"
            >
              All media
            </Link>
          )}
        </div>
      </div>

      <AnimatePresence mode="wait">
        <motion.div
          key={dayOffset}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {items.map(({ label, icon: Icon, item, cta }) => (
            <a
              key={item.id}
              href={item.url}
              target="_blank"
              rel="noreferrer"
              className="group flex flex-col justify-between p-4 rounded-[12px] border border-[var(--line)] bg-[var(--bg)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[var(--brand)]/50 hover:shadow-[var(--shadow-sm)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-2.5">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[var(--brand)]">
                    <Icon className="h-4 w-4" />
                    {label}
                  </span>
                  <span className="text-[11px] font-mono text-[var(--muted)]">
                    {item.duration}
                  </span>
                </div>
                <h3 className="text-sm font-semibold text-[var(--ink)] group-hover:text-[var(--brand)] transition-colors mb-1">
                  {item.title}
                </h3>
                <p className="text-xs text-[var(--muted)] leading-relaxed mb-3">
                  {item.description}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2.5 border-t border-[var(--line)] text-xs">
                <span className="text-[var(--muted)] font-medium">{item.creator}</span>
                <span className="inline-flex items-center gap-1 font-semibold text-[var(--brand)]">
                  {cta}
                  <ExternalLink className="h-3 w-3" />
                </span>
              </div>
            </a>
          ))}
        </motion.div>
      </AnimatePresence>
    </Card>
  );
}
