"use client";

import React, { Suspense, useMemo, useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bookmark,
  ExternalLink,
  GitBranch,
  Search,
  SlidersHorizontal,
  X,
  MessageSquare,
} from "lucide-react";
import { AppShell } from "@/components/layout/AppShell";
import { Card, Button, Badge } from "@/components/ui/Primitives";
import { usePrepHubStore } from "@/lib/store";
import { useToast } from "@/components/shared/ThemeProvider";
import organizationsData from "@/lib/data/organizations.json";
import type { Difficulty, Organization } from "@/types";
import { cn } from "@/lib/utils";

const ORGANIZATIONS = organizationsData as Organization[];

const ALL_LANGUAGES = Array.from(
  new Set(ORGANIZATIONS.flatMap((o) => o.languages))
).sort();
const ALL_DOMAINS = Array.from(
  new Set(ORGANIZATIONS.flatMap((o) => o.domains))
).sort();

function OrgLogo({ org, size = "md" }: { org: Organization; size?: "md" | "lg" }) {
  const [imgError, setImgError] = useState(false);
  const dim = size === "lg" ? "h-14 w-14 rounded-[12px]" : "h-11 w-11 rounded-[10px]";

  if (org.imageUrl && !imgError) {
    return (
      <div
        className={cn(
          dim,
          "border border-[var(--line)] flex items-center justify-center p-1.5 shrink-0 overflow-hidden"
        )}
        style={{ backgroundColor: org.imageBgColor || "#ffffff" }}
      >
        <img
          src={org.imageUrl}
          alt={`${org.name} logo`}
          onError={() => setImgError(true)}
          className="h-full w-full object-contain"
          loading="lazy"
        />
      </div>
    );
  }

  return (
    <div
      className={cn(
        dim,
        "bg-[var(--brand-soft)] text-[var(--brand)] font-bold text-sm flex items-center justify-center shrink-0"
      )}
    >
      {org.name.slice(0, 2).toUpperCase()}
    </div>
  );
}

function OrganizationsContent() {
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") ?? "";

  const { savedOrgIds, toggleSaveOrg } = usePrepHubStore();
  const { showToast } = useToast();

  const [query, setQuery] = useState(initialQuery);
  const [language, setLanguage] = useState<string>("all");
  const [domain, setDomain] = useState<string>("all");
  const [difficulty, setDifficulty] = useState<Difficulty | "all">("all");
  const [firstTimeOnly, setFirstTimeOnly] = useState(false);
  const [savedOnly, setSavedOnly] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);
  const [visibleCount, setVisibleCount] = useState(24);
  const [selectedOrg, setSelectedOrg] = useState<Organization | null>(null);

  useEffect(() => {
    const q = searchParams.get("q");
    if (q !== null) setQuery(q);
  }, [searchParams]);

  useEffect(() => {
    setVisibleCount(24);
  }, [query, language, domain, difficulty, firstTimeOnly, savedOnly]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedOrg(null);
    };
    if (selectedOrg) window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedOrg]);

  const filtered = useMemo(() => {
    return ORGANIZATIONS.filter((org) => {
      if (savedOnly && !savedOrgIds.includes(org.id)) return false;
      if (firstTimeOnly && !org.firstTimeFriendly) return false;
      if (difficulty !== "all" && org.difficulty !== difficulty) return false;
      if (language !== "all" && !org.languages.includes(language)) return false;
      if (domain !== "all" && !org.domains.includes(domain)) return false;
      if (query.trim()) {
        const q = query.toLowerCase();
        const hay = `${org.name} ${org.tagline} ${org.description} ${org.languages.join(
          " "
        )} ${org.domains.join(" ")} ${(org.topics || []).join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [query, language, domain, difficulty, firstTimeOnly, savedOnly, savedOrgIds]);

  const resetFilters = () => {
    setQuery("");
    setLanguage("all");
    setDomain("all");
    setDifficulty("all");
    setFirstTimeOnly(false);
    setSavedOnly(false);
  };

  const handleToggleSave = (org: Organization) => {
    const wasSaved = savedOrgIds.includes(org.id);
    toggleSaveOrg(org.id);
    showToast(
      wasSaved ? `Removed ${org.name} from shortlist.` : `Saved ${org.name} to shortlist.`,
      "success"
    );
  };

  const FilterPanel = (
    <div className="space-y-5">
      <div>
        <label
          htmlFor="filter-lang"
          className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)] font-mono mb-2"
        >
          Language / Tech
        </label>
        <select
          id="filter-lang"
          value={language}
          onChange={(e) => setLanguage(e.target.value)}
          className="w-full h-10 px-3 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-sm"
        >
          <option value="all">All technologies</option>
          {ALL_LANGUAGES.map((l) => (
            <option key={l} value={l}>
              {l}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-domain"
          className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)] font-mono mb-2"
        >
          Category / Domain
        </label>
        <select
          id="filter-domain"
          value={domain}
          onChange={(e) => setDomain(e.target.value)}
          className="w-full h-10 px-3 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-sm"
        >
          <option value="all">All domains</option>
          {ALL_DOMAINS.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="filter-difficulty"
          className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)] font-mono mb-2"
        >
          Difficulty
        </label>
        <select
          id="filter-difficulty"
          value={difficulty}
          onChange={(e) => setDifficulty(e.target.value as Difficulty | "all")}
          className="w-full h-10 px-3 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] text-sm"
        >
          <option value="all">Any difficulty</option>
          <option value="beginner">Beginner</option>
          <option value="intermediate">Intermediate</option>
          <option value="advanced">Advanced</option>
        </select>
      </div>

      <div className="space-y-2.5 pt-2 border-t border-[var(--line)]">
        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={firstTimeOnly}
            onChange={(e) => setFirstTimeOnly(e.target.checked)}
            className="h-4 w-4 accent-[var(--brand)] rounded"
          />
          <span>First-time friendly</span>
        </label>

        <label className="flex items-center gap-2.5 text-sm cursor-pointer">
          <input
            type="checkbox"
            checked={savedOnly}
            onChange={(e) => setSavedOnly(e.target.checked)}
            className="h-4 w-4 accent-[var(--brand)] rounded"
          />
          <span>Saved only ({savedOrgIds.length})</span>
        </label>
      </div>

      <Button variant="secondary" size="sm" onClick={resetFilters} className="w-full">
        Reset filters
      </Button>
    </div>
  );

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
      className="space-y-6"
    >
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge tone="brand">GSoC Organizations</Badge>
            <span className="text-xs font-mono text-[var(--muted)]">
              {ORGANIZATIONS.length} verified orgs
            </span>
          </div>
          <h1 className="text-2xl sm:text-[28px] font-bold">GSoC Organization Explorer</h1>
          <p className="text-sm text-[var(--muted)] mt-1">
            Showing {filtered.length} of {ORGANIZATIONS.length} GSoC organizations ·{" "}
            {savedOrgIds.length} saved · Click any card for full details &amp; dev website.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setShowMobileFilters(!showMobileFilters)}
          className="lg:hidden inline-flex items-center gap-2 h-10 px-3 rounded-[8px] border border-[var(--line)] bg-[var(--surface)] text-sm font-medium"
        >
          <SlidersHorizontal className="h-4 w-4" />
          Filters
        </button>
      </div>

      {/* Search bar */}
      <div className="relative">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--muted)]" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search by organization name, language, topic, or domain..."
          aria-label="Search organizations"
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

      {showMobileFilters && <Card className="lg:hidden p-5">{FilterPanel}</Card>}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Desktop Filter Sidebar */}
        <Card className="hidden lg:block lg:col-span-3 p-5 sticky top-24">
          {FilterPanel}
        </Card>

        {/* Organization Grid */}
        <div className="lg:col-span-9">
          {filtered.length === 0 ? (
            <Card className="text-center py-12">
              <p className="text-base font-medium mb-1">No organizations match your filters</p>
              <p className="text-sm text-[var(--muted)] mb-5">
                Try clearing one or more filters to see more organizations.
              </p>
              <Button variant="secondary" onClick={resetFilters}>
                Reset filters
              </Button>
            </Card>
          ) : (
            <div className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {filtered.slice(0, visibleCount).map((org, idx) => {
                  const isSaved = savedOrgIds.includes(org.id);
                  const diffTone =
                    org.difficulty === "beginner"
                      ? "success"
                      : org.difficulty === "intermediate"
                      ? "info"
                      : "merged";
                  const recentYears = [...org.yearsParticipated].slice(-3).reverse();

                  return (
                    <motion.div
                      key={org.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{
                        duration: 0.22,
                        delay: Math.min((idx % 24) * 0.025, 0.24),
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      whileHover={{ y: -2 }}
                      className="h-full"
                    >
                      <Card
                        onClick={() => setSelectedOrg(org)}
                        className="group h-full flex flex-col justify-between cursor-pointer transition-all duration-150 hover:border-[var(--brand)]/50 hover:shadow-[var(--shadow-md)]"
                      >
                        <div>
                          <div className="flex items-start justify-between gap-3 mb-3">
                            <div className="flex items-center gap-3 min-w-0">
                              <OrgLogo org={org} />
                              <div className="min-w-0">
                                <h2 className="text-base font-semibold truncate group-hover:text-[var(--brand)] transition-colors">
                                  {org.name}
                                </h2>
                                <div className="flex flex-wrap items-center gap-1 mt-1">
                                  {recentYears.map((y) => (
                                    <span
                                      key={y}
                                      className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-[var(--surface-subtle)] text-[var(--muted)] tabular-nums"
                                    >
                                      {y}
                                    </span>
                                  ))}
                                  {org.yearsParticipated.length > 3 && (
                                    <span className="font-mono text-[10px] text-[var(--muted)]">
                                      +{org.yearsParticipated.length - 3}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>

                            <motion.button
                              type="button"
                              whileTap={{ scale: 1.15 }}
                              transition={{ duration: 0.2 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleToggleSave(org);
                              }}
                              aria-label={
                                isSaved
                                  ? `Remove ${org.name} from saved`
                                  : `Save ${org.name}`
                              }
                              className={cn(
                                "h-9 px-2.5 rounded-[8px] border text-xs font-medium inline-flex items-center gap-1.5 transition-colors cursor-pointer shrink-0",
                                isSaved
                                  ? "border-[var(--brand)] bg-[var(--brand-soft)] text-[var(--brand)]"
                                  : "border-[var(--line)] bg-[var(--bg)] text-[var(--muted)] hover:text-[var(--ink)]"
                              )}
                            >
                              <Bookmark
                                className={cn("h-3.5 w-3.5", isSaved && "fill-current")}
                              />
                              <span>{isSaved ? "Saved" : "Save"}</span>
                            </motion.button>
                          </div>

                          <p className="text-sm text-[var(--muted)] leading-relaxed mb-4 line-clamp-3">
                            {org.description}
                          </p>

                          <div className="flex flex-wrap gap-1.5 mb-4">
                            {org.languages.slice(0, 4).map((l) => (
                              <Badge key={l} tone="neutral">
                                {l}
                              </Badge>
                            ))}
                            <Badge tone={diffTone} className="capitalize">
                              {org.difficulty}
                            </Badge>
                            {org.firstTimeFriendly && (
                              <Badge tone="brand">First-time friendly</Badge>
                            )}
                          </div>
                        </div>

                        <div
                          className="pt-3 border-t border-[var(--line)] space-y-2.5 text-xs"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="flex items-center justify-between gap-2 rounded-[8px] bg-[var(--surface-subtle)] px-2.5 py-1.5">
                            <span className="font-mono text-[11px] text-[var(--muted)] truncate">
                              Dev website:{" "}
                              <span className="text-[var(--ink)]">
                                {org.website.replace(/^https?:\/\//, "")}
                              </span>
                            </span>
                            <a
                              href={org.website}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 font-semibold text-[var(--brand)] hover:underline shrink-0"
                            >
                              Open
                              <ExternalLink className="h-3 w-3" />
                            </a>
                          </div>

                          <div className="flex items-center justify-between">
                            <span className="text-[var(--muted)] truncate pr-2">
                              {org.domains.slice(0, 2).join(" · ")}
                            </span>
                            <div className="flex items-center gap-3 shrink-0">
                              <a
                                href={org.repository}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 font-medium text-[var(--ink)] hover:text-[var(--brand)]"
                              >
                                <GitBranch className="h-3.5 w-3.5" />
                                Ideas/Repo
                              </a>
                              {org.gsocUrl && (
                                <a
                                  href={org.gsocUrl}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="inline-flex items-center gap-1 font-medium text-[var(--muted)] hover:text-[var(--brand)]"
                                >
                                  GSoC
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              )}
                            </div>
                          </div>
                        </div>
                      </Card>
                    </motion.div>
                  );
                })}
              </div>

              {visibleCount < filtered.length && (
                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                  <Button
                    variant="secondary"
                    onClick={() => setVisibleCount((c) => c + 24)}
                  >
                    Show 24 more ({filtered.length - visibleCount} remaining)
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={() => setVisibleCount(filtered.length)}
                  >
                    Show all {filtered.length}
                  </Button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Organization Detail Modal */}
      <AnimatePresence>
        {selectedOrg && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--scrim)] p-4"
            onClick={() => setSelectedOrg(null)}
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.97, y: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.97, y: 10 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[600px] max-h-[85vh] overflow-y-auto rounded-[16px] border border-[var(--line)] bg-[var(--surface)] p-6 shadow-[var(--shadow-md)]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3.5 min-w-0">
                  <OrgLogo org={selectedOrg} size="lg" />
                  <div className="min-w-0">
                    <Badge tone="brand" className="mb-1">
                      GSoC Organization
                    </Badge>
                    <h2 className="text-xl font-bold truncate">{selectedOrg.name}</h2>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedOrg(null)}
                  aria-label="Close details"
                  className="p-1.5 rounded text-[var(--muted)] hover:text-[var(--ink)] cursor-pointer"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>

              <p className="text-sm text-[var(--muted)] leading-relaxed mb-5">
                {selectedOrg.description}
              </p>

              {/* Years & Project Counts */}
              <div className="mb-5">
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] font-mono mb-2">
                  GSoC Participation History
                </p>
                <div className="flex flex-wrap gap-2">
                  {[...selectedOrg.yearsParticipated].reverse().map((y) => {
                    const count = selectedOrg.yearProjectCounts?.[String(y)];
                    return (
                      <span
                        key={y}
                        className="inline-flex items-center gap-1.5 rounded-[8px] border border-[var(--line)] bg-[var(--bg)] px-2.5 py-1 text-xs font-mono"
                      >
                        <span className="font-semibold text-[var(--ink)]">{y}</span>
                        {typeof count === "number" && (
                          <span className="text-[var(--muted)]">· {count} proj</span>
                        )}
                      </span>
                    );
                  })}
                </div>
              </div>

              {/* Technologies & Topics */}
              <div className="space-y-3 mb-6">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] font-mono mb-1.5">
                    Technologies
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {selectedOrg.languages.map((l) => (
                      <Badge key={l} tone="neutral">
                        {l}
                      </Badge>
                    ))}
                  </div>
                </div>

                {selectedOrg.topics && selectedOrg.topics.length > 0 && (
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)] font-mono mb-1.5">
                      Topics
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {selectedOrg.topics.map((t) => (
                        <Badge key={t} tone="info">
                          {t}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Action Links */}
              <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--line)]">
                <div className="flex flex-wrap gap-2">
                  <a href={selectedOrg.website} target="_blank" rel="noreferrer">
                    <Button size="sm">
                      Dev Website
                      <ExternalLink className="h-3.5 w-3.5" />
                    </Button>
                  </a>
                  <a href={selectedOrg.repository} target="_blank" rel="noreferrer">
                    <Button variant="secondary" size="sm">
                      <GitBranch className="h-3.5 w-3.5" />
                      Ideas / Repo
                    </Button>
                  </a>
                  {selectedOrg.communityUrl && (
                    <a
                      href={selectedOrg.communityUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Button variant="secondary" size="sm">
                        <MessageSquare className="h-3.5 w-3.5" />
                        Community
                      </Button>
                    </a>
                  )}
                </div>

                <Button
                  variant={savedOrgIds.includes(selectedOrg.id) ? "secondary" : "primary"}
                  size="sm"
                  onClick={() => handleToggleSave(selectedOrg)}
                >
                  <Bookmark
                    className={cn(
                      "h-3.5 w-3.5",
                      savedOrgIds.includes(selectedOrg.id) && "fill-current"
                    )}
                  />
                  {savedOrgIds.includes(selectedOrg.id) ? "Saved" : "Save org"}
                </Button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function OrganizationsPage() {
  return (
    <AppShell>
      <Suspense
        fallback={
          <div className="space-y-4">
            <div className="h-8 w-56 rounded bg-[var(--surface-subtle)] animate-pulse" />
            <div className="h-11 w-full rounded bg-[var(--surface-subtle)] animate-pulse" />
          </div>
        }
      >
        <OrganizationsContent />
      </Suspense>
    </AppShell>
  );
}
