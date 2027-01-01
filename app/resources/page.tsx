"use client";

import React, { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { ExternalLink, Search, X, Youtube, Headphones } from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, Badge } from "@/components/ui/Primitives";
import { DailyMediaSpotlight } from "@/components/shared/DailyMediaSpotlight";
import { PastProposalsSection } from "@/components/shared/PastProposalsSection";
import resourcesData from "@/lib/data/resources.json";
import { getAllMedia } from "@/lib/media";
import type { ResourceCategory, ResourceItem } from "@/types";
import { cn } from "@/lib/utils";

const RESOURCES = resourcesData as ResourceItem[];
const ALL_MEDIA = getAllMedia();

const CATEGORIES: ("All" | "YouTube Videos" | "Podcasts" | ResourceCategory)[] = [
  "All",
  "YouTube Videos",
  "Podcasts",
  "Official guides",
  "Git & GitHub",
  "Open-source etiquette",
  "Proposal writing",
  "Community communication",
  "Past projects",
  "Beginner issues",
];

export default function ResourcesPage() {
  const [category, setCategory] = useState<
    "All" | "YouTube Videos" | "Podcasts" | ResourceCategory
  >("All");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    if (category === "YouTube Videos" || category === "Podcasts") return [];
    return RESOURCES.filter((r) => {
      if (category !== "All" && r.category !== category) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${r.title} ${r.description} ${r.source} ${r.category}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, query]);

  const filteredMedia = useMemo(() => {
    if (category !== "All" && category !== "YouTube Videos" && category !== "Podcasts") {
      return [];
    }
    return ALL_MEDIA.filter((m) => {
      if (category === "YouTube Videos" && m.type !== "video") return false;
      if (category === "Podcasts" && m.type !== "podcast") return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${m.title} ${m.description} ${m.creator} ${m.topic}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [category, query]);

  return (
    <AppShell>
      <motion.div
        initial={{ opacity: 0, y: 8 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
        className="space-y-6"
      >
        <div>
          <h1 className="text-2xl sm:text-[28px] font-bold">Resource library</h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            Curated guides, plus daily-rotating YouTube videos and engineering podcasts.
          </p>
        </div>

        {/* Daily Rotating Video & Podcast */}
        <DailyMediaSpotlight showBrowseLink={false} />

        {/* Search */}
        <div className="relative max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search resources..."
            aria-label="Search resources"
            className="w-full h-11 pl-10 pr-10 rounded-[10px] border border-[var(--border-control)] bg-[var(--surface)] text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="absolute right-3 top-1/2 -translate-y-1/2 text-[var(--muted)] hover:text-[var(--ink)]"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => {
            const active = category === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={cn(
                  "h-9 px-3.5 rounded-[8px] text-xs font-medium border transition-colors cursor-pointer",
                  active
                    ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                    : "border-[var(--line)] bg-[var(--surface)] text-[var(--muted)] hover:text-[var(--ink)]"
                )}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Resource & Media Cards */}
        {filtered.length === 0 && filteredMedia.length === 0 ? (
          <Card className="text-center py-12">
            <p className="text-base font-medium mb-1">No resources match your search</p>
            <p className="text-sm text-[var(--muted)]">
              Try another keyword or switch back to All categories.
            </p>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filteredMedia.map((m, idx) => (
              <motion.a
                key={m.id}
                href={m.url}
                target="_blank"
                rel="noreferrer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: Math.min(idx * 0.03, 0.24),
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -2 }}
                className="group block"
              >
                <Card className="h-full flex flex-col justify-between transition-all duration-150 group-hover:shadow-[var(--shadow-md)]">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <Badge tone={m.type === "video" ? "brand" : "merged"}>
                        {m.type === "video" ? (
                          <Youtube className="h-3.5 w-3.5" />
                        ) : (
                          <Headphones className="h-3.5 w-3.5" />
                        )}
                        {m.type === "video" ? "YouTube Video" : "Podcast"}
                      </Badge>
                      <span className="text-xs font-mono text-[var(--muted)]">
                        {m.duration}
                      </span>
                    </div>
                    <h2 className="text-base font-semibold mb-1.5 group-hover:text-[var(--brand)] transition-colors">
                      {m.title}
                    </h2>
                    <p className="text-sm text-[var(--muted)] leading-relaxed">
                      {m.description}
                    </p>
                  </div>
                  <p className="text-xs font-mono text-[var(--muted)] mt-4 pt-3 border-t border-[var(--line)] flex items-center justify-between">
                    <span>{m.creator}</span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </p>
                </Card>
              </motion.a>
            ))}

            {filtered.map((res, idx) => (
              <motion.a
                key={res.id}
                href={res.url}
                target="_blank"
                rel="noreferrer"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{
                  duration: 0.22,
                  delay: Math.min(idx * 0.04, 0.24),
                  ease: [0.22, 1, 0.36, 1],
                }}
                whileHover={{ y: -2 }}
                className="group block"
              >
                <Card className="h-full flex flex-col justify-between transition-all duration-150 group-hover:-translate-y-0.5 group-hover:shadow-[var(--shadow-md)]">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <Badge tone="brand">{res.category}</Badge>
                      <ExternalLink className="h-4 w-4 text-[var(--muted)] group-hover:text-[var(--brand)] transition-colors" />
                    </div>
                    <h2 className="text-base font-semibold mb-1.5 group-hover:text-[var(--brand)] transition-colors">
                      {res.title}
                    </h2>
                    <p className="text-sm text-[var(--muted)] leading-relaxed">
                      {res.description}
                    </p>
                  </div>
                  <p className="text-xs font-mono text-[var(--muted)] mt-4 pt-3 border-t border-[var(--line)]">
                    {res.source}
                  </p>
                </Card>
              </motion.a>
            ))}
          </div>
        )}

        {/* Past Accepted Proposals Demo Section at bottom */}
        <PastProposalsSection />
      </motion.div>
    </AppShell>
  );
}
