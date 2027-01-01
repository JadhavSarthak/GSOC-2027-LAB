"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Search,
  Sun,
  Moon,
  GitBranch,
  FileText,
  Building2,
  Target,
  X,
  Circle,
} from "lucide-react";
import { ScrambleText } from "@/components/shared/ScrambleText";
import { usePrepHubStore } from "@/lib/store";
import { fetchOrganizationsWithCache, getCachedOrganizations } from "@/lib/orgCache";
import type { Organization } from "@/types";

function Hero3DObject() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const size = 220;
    canvas.width = size;
    canvas.height = size;

    // 3D 6-arm sculptural jack + icosahedron core inspired by ChainGPT Labs hero object
    const t = (1 + Math.sqrt(5)) / 2;
    const rawVerts: [number, number, number][] = [
      [-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0],
      [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t],
      [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1],
    ];
    const verts = rawVerts.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len] as [number, number, number];
    });
    const edges: [number, number][] = [
      [0, 11], [0, 5], [0, 1], [0, 7], [0, 10],
      [1, 5], [5, 11], [11, 10], [10, 7], [7, 1],
      [3, 9], [3, 4], [3, 2], [3, 6], [3, 8],
      [4, 9], [2, 4], [6, 2], [8, 6], [9, 8],
      [4, 5], [5, 9], [9, 1], [1, 8], [8, 7],
      [7, 6], [6, 10], [10, 2], [2, 11], [11, 4],
    ];

    const arms: [number, number, number][] = [
      [1.35, 0, 0], [-1.35, 0, 0],
      [0, 1.35, 0], [0, -1.35, 0],
      [0, 0, 1.35], [0, 0, -1.35],
    ];

    let rx = 0.45;
    let ry = 0.65;
    let mx = 0;
    let my = 0;
    let rafId = 0;

    const onMove = (e: MouseEvent) => {
      mx = (e.clientX / window.innerWidth - 0.5) * 0.9;
      my = (e.clientY / window.innerHeight - 0.5) * 0.9;
    };
    window.addEventListener("mousemove", onMove, { passive: true });

    const project = (vx: number, vy: number, vz: number, cosX: number, sinX: number, cosY: number, sinY: number) => {
      const x1 = vx * cosY - vz * sinY;
      const z1 = vx * sinY + vz * cosY;
      const y2 = vy * cosX - z1 * sinX;
      const z2 = vy * sinX + z1 * cosX;
      const scale = 195 / (3.3 - z2);
      return [size / 2 + x1 * scale, size / 2 + y2 * scale, z2] as const;
    };

    const draw = () => {
      ctx.clearRect(0, 0, size, size);
      if (!reduced) {
        rx += 0.006 + my * 0.012;
        ry += 0.009 + mx * 0.012;
      }

      const cosX = Math.cos(rx);
      const sinX = Math.sin(rx);
      const cosY = Math.cos(ry);
      const sinY = Math.sin(ry);

      // Draw sculptural thick arms
      const center = project(0, 0, 0, cosX, sinX, cosY, sinY);
      for (const [ax, ay, az] of arms) {
        const [px, py, pz] = project(ax, ay, az, cosX, sinX, cosY, sinY);
        ctx.strokeStyle = pz > 0 ? "rgba(255, 255, 255, 0.92)" : "rgba(200, 200, 200, 0.35)";
        ctx.lineWidth = pz > 0 ? 11 : 7;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(center[0], center[1]);
        ctx.lineTo(px, py);
        ctx.stroke();

        ctx.fillStyle = pz > 0 ? "#FF6B00" : "#888888";
        ctx.beginPath();
        ctx.arc(px, py, 3.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Draw wireframe icosahedron overlay
      const projected = verts.map(([vx, vy, vz]) => project(vx, vy, vz, cosX, sinX, cosY, sinY));
      ctx.strokeStyle = "rgba(255, 107, 0, 0.65)";
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      for (const [a, b] of edges) {
        ctx.moveTo(projected[a][0], projected[a][1]);
        ctx.lineTo(projected[b][0], projected[b][1]);
      }
      ctx.stroke();

      if (!reduced) rafId = requestAnimationFrame(draw);
    };

    draw();
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener("mousemove", onMove);
    };
  }, []);

  return <canvas ref={canvasRef} aria-hidden="true" className="w-[180px] h-[180px]" />;
}

const PROBLEMS = [
  {
    idx: "01",
    title: "NO CLEAR ORGANIZATION FIT",
    body: "Browsing 500+ historical GSoC organizations without filtering by your stack, difficulty, or first-time friendliness wastes critical prep weeks.",
  },
  {
    idx: "02",
    title: "INFORMATION WITHOUT SEQUENCE",
    body: "Reading scattered tutorials without a week-by-week sequence stalls momentum before your first pull request is ever merged.",
  },
  {
    idx: "03",
    title: "UNSTRUCTURED PROPOSALS",
    body: "Drafting a proposal in the final week without clear milestones, deliverables, or mentor review leads to avoidable rejections.",
  },
];

const MODULES = [
  {
    idx: "01",
    icon: Target,
    title: "READINESS DIAGNOSTIC",
    body: "Live 0–100 score across 6 weighted GSoC criteria with clear strengths, gaps, and your single next step.",
    href: "/dashboard",
    cta: "OPEN DASHBOARD",
  },
  {
    idx: "02",
    icon: Building2,
    title: "514+ ORG EXPLORER",
    body: "Filter every GSoC organization by language, domain, participation years, and official dev website.",
    href: "/organizations",
    cta: "EXPLORE ORGS",
  },
  {
    idx: "03",
    icon: GitBranch,
    title: "CONTRIBUTION TRACKER",
    body: "Log open issues, pull requests, merged PRs, and mentor conversations in one structured timeline.",
    href: "/tracker",
    cta: "OPEN TRACKER",
  },
  {
    idx: "04",
    icon: FileText,
    title: "PROPOSAL WORKSPACE",
    body: "9-section GSoC proposal outline with word-count targets, review checklist, and Markdown export.",
    href: "/proposal",
    cta: "OPEN WRITER",
  },
];

export default function HomePage() {
  const { theme, toggleTheme } = usePrepHubStore();
  const [orgs, setOrgs] = useState<Organization[]>([]);
  const [search, setSearch] = useState("");
  const [partnerOffset, setPartnerOffset] = useState(0);

  useEffect(() => {
    const cached = getCachedOrganizations();
    if (cached) setOrgs(cached);
    fetchOrganizationsWithCache()
      .then((data) => setOrgs(data))
      .catch(() => {});
  }, []);

  const featuredOrgs = useMemo(() => {
    if (orgs.length === 0) return [];
    const slice: Organization[] = [];
    for (let i = 0; i < 4; i++) {
      slice.push(orgs[(partnerOffset + i) % orgs.length]);
    }
    return slice;
  }, [orgs, partnerOffset]);

  const searchResults = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orgs.slice(0, 6);
    return orgs
      .filter((o) =>
        `${o.name} ${o.languages.join(" ")} ${o.domains.join(" ")}`
          .toLowerCase()
          .includes(q)
      )
      .slice(0, 6);
  }, [orgs, search]);

  return (
    <div className="min-h-screen bg-transparent text-[var(--text)]">
      {/* Top Bar matching ChainGPT Labs */}
      <header className="sticky top-0 z-30 border-b border-[var(--border)] bg-[var(--bg)]/95 backdrop-blur-sm">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-4">
          <Link href="/" className="flex items-center gap-3 shrink-0">
            <span className="inline-flex h-8 w-8 items-center justify-center rounded-[6px] bg-[var(--primary)] text-[var(--on-primary)] font-mono font-bold text-xs">
              G27
            </span>
            <span className="font-bold text-sm sm:text-base tracking-tight uppercase">
              GSOC 2027 <span className="text-[var(--primary)]">LABS</span>
            </span>
          </Link>

          <nav className="hidden lg:flex items-center gap-7 text-xs font-mono text-[var(--text)]">
            <Link href="/dashboard" className="hover:text-[var(--primary)] transition-colors">
              Dashboard
            </Link>
            <Link href="/organizations" className="hover:text-[var(--primary)] transition-colors">
              Organizations
            </Link>
            <Link href="/tracker" className="hover:text-[var(--primary)] transition-colors">
              Tracker
            </Link>
            <Link href="/proposal" className="hover:text-[var(--primary)] transition-colors">
              Proposal
            </Link>
            <Link href="/resources" className="hover:text-[var(--primary)] transition-colors">
              Resources
            </Link>
            <a href="#mission" className="hover:text-[var(--primary)] transition-colors">
              Mission
            </a>
          </nav>

          <div className="flex items-center gap-2.5 shrink-0">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              className="inline-flex h-9 w-9 items-center justify-center border border-[var(--border)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)] cursor-pointer"
            >
              {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <Link
              href="/onboarding"
              className="btn-chamfer inline-flex items-center gap-2 h-10 px-5 bg-[var(--primary)] text-[var(--on-primary)] text-xs font-mono font-bold uppercase tracking-wider hover:bg-[var(--primary-hover)] transition-colors"
            >
              Start Preparing
            </Link>
          </div>
        </div>
      </header>

      {/* ARCHITECTURAL GRID HERO (ChainGPT Labs Layout + "GSOC 2027" left headline) */}
      <section className="max-w-[1440px] mx-auto border-x border-[var(--border)]">
        <div className="grid grid-cols-1 lg:grid-cols-[48px_1fr_48px]">
          {/* Left Rail */}
          <div className="hidden lg:flex flex-col items-center border-r border-[var(--border)] pt-4">
            <div className="h-10 w-10 border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-[var(--text-muted)]">
              <X className="h-4 w-4" />
            </div>
          </div>

          {/* Center 4-Column Structural Grid */}
          <div className="min-w-0">
            {/* Row 1: Top Grid Spacer */}
            <div className="hidden sm:grid grid-cols-4 h-12 border-b border-[var(--border)]">
              <div className="border-r border-[var(--border)]" />
              <div className="border-r border-[var(--border)]" />
              <div className="border-r border-[var(--border)]" />
              <div />
            </div>

            {/* Row 2: Giant Headline Band with "GSOC 2027" on left side + Orange Corner Dots */}
            <div className="relative border-b border-[var(--border)] py-8 sm:py-12 overflow-hidden">
              {/* 4 Orange Corner Square Markers */}
              <span aria-hidden="true" className="absolute top-3 left-3 h-2.5 w-2.5 bg-[var(--primary)]" />
              <span aria-hidden="true" className="absolute top-3 right-3 h-2.5 w-2.5 bg-[var(--primary)]" />
              <span aria-hidden="true" className="absolute bottom-3 left-3 h-2.5 w-2.5 bg-[var(--primary)]" />
              <span aria-hidden="true" className="absolute bottom-3 right-3 h-2.5 w-2.5 bg-[var(--primary)]" />

              {/* Left-side Headline "GSOC 2027" at start of website */}
              <div className="px-6 sm:px-10 mb-3 flex flex-wrap items-baseline gap-4">
                <h1 className="text-[44px] sm:text-[64px] lg:text-[82px] font-bold leading-none tracking-tight uppercase text-[var(--text)]">
                  <ScrambleText text="GSOC 2027" />
                </h1>
                <span className="text-xs font-mono uppercase tracking-[0.2em] text-[var(--primary)] font-bold">
                  // OPEN SOURCE PREP HUB
                </span>
              </div>

              {/* Continuous Kinetic Marquee Display Strip */}
              <div className="overflow-hidden py-2">
                <div className="animate-marquee text-[36px] sm:text-[54px] lg:text-[68px] font-bold uppercase tracking-[0.06em] leading-none text-[var(--text)] select-none">
                  <span className="pr-12">BACKING TOMORROW&apos;S CONTRIBUTORS</span>
                  <span className="pr-12 text-[var(--primary)]">//</span>
                  <span className="pr-12">GSOC 2027</span>
                  <span className="pr-12 text-[var(--primary)]">//</span>
                  <span className="pr-12">BACKING TOMORROW&apos;S CONTRIBUTORS</span>
                  <span className="pr-12 text-[var(--primary)]">//</span>
                  <span className="pr-12">GSOC 2027</span>
                </div>
              </div>

              <div className="px-6 sm:px-10 mt-4 flex items-center gap-6 text-xs font-mono uppercase tracking-widest text-[var(--text-muted)]">
                <span>GSOC 2027</span>
                <span>BACKING TOMORROW</span>
                <span className="hidden sm:inline">{orgs.length || 514} VERIFIED ORGS</span>
              </div>
            </div>

            {/* Row 3: 4-Column Lower Grid (Left Copy + CTA, Right Black 3D Object Box) */}
            <div className="grid grid-cols-1 md:grid-cols-4 border-b border-[var(--border)]">
              {/* Left Copy + Chamfered CTA */}
              <div className="md:col-span-2 border-b md:border-b-0 md:border-r border-[var(--border)] p-6 sm:p-10 flex flex-col justify-between gap-8">
                <p className="text-sm sm:text-base font-mono text-[var(--text)] leading-relaxed max-w-[38ch]">
                  Backing the next wave of GSoC builders — transforming open-source curiosity into
                  merged pull requests and accepted proposals.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <Link
                    href="/dashboard"
                    className="btn-chamfer inline-flex items-center justify-center gap-2 h-11 px-7 bg-[var(--primary)] text-[var(--on-primary)] text-xs font-mono font-bold uppercase tracking-wider hover:bg-[var(--primary-hover)] transition-transform duration-100 active:scale-[0.98]"
                  >
                    Open Dashboard
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/organizations"
                    className="inline-flex items-center justify-center gap-2 h-11 px-5 border border-[var(--border-control)] bg-[var(--surface)] text-xs font-mono font-semibold uppercase tracking-wider hover:border-[var(--primary)] transition-colors"
                  >
                    Explore Orgs
                  </Link>
                </div>
              </div>

              {/* Empty Spacer Column (matches architectural grid) */}
              <div className="hidden md:block border-r border-[var(--border)]" />

              {/* Right Black 3D Object Box + OUR ORGS bar */}
              <div className="flex flex-col justify-between">
                <div className="p-6 flex items-center justify-center border-b border-[var(--border)]">
                  <div className="relative bg-[#111111] p-4 w-[212px] h-[212px] flex items-center justify-center">
                    <span aria-hidden="true" className="absolute top-2 left-2 h-2.5 w-2.5 border-t border-l border-white/70" />
                    <span aria-hidden="true" className="absolute top-2 right-2 h-2.5 w-2.5 border-t border-r border-white/70" />
                    <span aria-hidden="true" className="absolute bottom-2 left-2 h-2.5 w-2.5 border-b border-l border-white/70" />
                    <span aria-hidden="true" className="absolute bottom-2 right-2 h-2.5 w-2.5 border-b border-r border-white/70" />
                    <Hero3DObject />
                  </div>
                </div>

                <div className="grid grid-cols-[1fr_44px_44px] h-12 items-center text-xs font-mono">
                  <span className="px-4 uppercase tracking-wider text-[var(--text)]">
                    OUR ORGS:
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setPartnerOffset((p) => (orgs.length ? (p - 4 + orgs.length) % orgs.length : 0))
                    }
                    aria-label="Previous organizations"
                    className="h-full border-l border-[var(--border)] flex items-center justify-center hover:bg-[var(--surface)] cursor-pointer"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setPartnerOffset((p) => (orgs.length ? (p + 4) % orgs.length : 0))
                    }
                    aria-label="Next organizations"
                    className="h-full border-l border-[var(--border)] flex items-center justify-center hover:bg-[var(--surface)] cursor-pointer"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Row 4: Featured GSoC Organizations Strip (like Chainlink / TRON / BNB / OKX strip) */}
            <div className="grid grid-cols-2 lg:grid-cols-4 border-b border-[var(--border)] bg-[var(--surface)]">
              {featuredOrgs.map((org, idx) => (
                <a
                  key={org.id}
                  href={org.website}
                  target="_blank"
                  rel="noreferrer"
                  className={`group flex items-center justify-center gap-3 h-24 px-4 hover:bg-[var(--surface-subtle)] transition-colors ${
                    idx < 3 ? "border-r border-[var(--border)]" : ""
                  } ${idx < 2 ? "border-b lg:border-b-0 border-[var(--border)]" : ""}`}
                >
                  {org.imageUrl ? (
                    <img
                      src={org.imageUrl}
                      alt={`${org.name} logo`}
                      className="h-7 w-7 object-contain shrink-0"
                      loading="lazy"
                    />
                  ) : (
                    <span className="h-7 w-7 rounded bg-[var(--brand-soft)] text-[var(--primary)] text-xs font-bold flex items-center justify-center shrink-0">
                      {org.name.slice(0, 2).toUpperCase()}
                    </span>
                  )}
                  <span className="font-bold text-sm sm:text-base truncate group-hover:text-[var(--primary)] transition-colors">
                    {org.name}
                  </span>
                </a>
              ))}
            </div>
          </div>

          {/* Right Rail */}
          <div className="hidden lg:flex flex-col items-center border-l border-[var(--border)] pt-4 gap-2">
            <div className="h-10 w-10 border border-[var(--border)] bg-[var(--surface)] flex items-center justify-center text-[var(--text-muted)]">
              <Circle className="h-3.5 w-3.5" />
            </div>
            <Link
              href="/organizations"
              aria-label="Organizations"
              className="h-9 w-9 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--primary)]"
            >
              <Building2 className="h-4 w-4" />
            </Link>
            <Link
              href="/tracker"
              aria-label="Tracker"
              className="h-9 w-9 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--primary)]"
            >
              <GitBranch className="h-4 w-4" />
            </Link>
            <Link
              href="/proposal"
              aria-label="Proposal"
              className="h-9 w-9 flex items-center justify-center text-[var(--text-muted)] hover:text-[var(--primary)]"
            >
              <FileText className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* 01/ MISSION & PROBLEMS */}
      <section id="mission" className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono uppercase tracking-widest text-[var(--primary)] mb-2">
              [ 01 / THE MISSION ]
            </p>
            <h2 className="text-3xl sm:text-4xl font-bold uppercase tracking-tight">
              From zero to merged PR
            </h2>
          </div>
          <p className="text-sm text-[var(--text-muted)] max-w-md font-mono">
            Most tools only list organizations. GSoC Prep Hub is the structured execution layer
            between interest and an accepted proposal.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {PROBLEMS.map((p) => (
            <div
              key={p.idx}
              className="relative border border-[var(--border)] bg-[var(--surface)] p-6"
            >
              <span className="text-xs font-mono font-bold text-[var(--primary)]">
                // {p.idx}
              </span>
              <h3 className="text-lg font-bold uppercase mt-2 mb-2">{p.title}</h3>
              <p className="text-sm text-[var(--text-muted)] leading-relaxed">{p.body}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 02/ CORE MODULES */}
      <section id="modules" className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12">
        <div className="mb-8">
          <p className="text-xs font-mono uppercase tracking-widest text-[var(--primary)] mb-2">
            [ 02 / WHAT WE DO ]
          </p>
          <h2 className="text-3xl sm:text-4xl font-bold uppercase tracking-tight">
            Four focused workspaces
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {MODULES.map((m) => {
            const Icon = m.icon;
            return (
              <Link
                key={m.idx}
                href={m.href}
                className="group relative border border-[var(--border)] bg-[var(--surface)] p-6 hover:border-[var(--primary)] transition-colors flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex h-10 w-10 items-center justify-center bg-[var(--brand-soft)] text-[var(--primary)]">
                      <Icon className="h-5 w-5" />
                    </span>
                    <span className="text-xs font-mono text-[var(--text-muted)]">
                      MODULE // {m.idx}
                    </span>
                  </div>
                  <h3 className="text-xl font-bold uppercase mb-2 group-hover:text-[var(--primary)] transition-colors">
                    {m.title}
                  </h3>
                  <p className="text-sm text-[var(--text-muted)] leading-relaxed mb-5">
                    {m.body}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase text-[var(--primary)]">
                  {m.cta}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            );
          })}
        </div>
      </section>

      {/* 03/ LIVE ORGANIZATION SEARCH */}
      <section id="search" className="max-w-[1440px] mx-auto px-4 sm:px-6 py-12">
        <div className="border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
            <div>
              <p className="text-xs font-mono uppercase tracking-widest text-[var(--primary)] mb-1">
                [ 03 / LIVE ORG INDEX ]
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold uppercase">
                Search {orgs.length || 514} GSoC organizations
              </h2>
            </div>
            <Link
              href="/organizations"
              className="text-xs font-mono font-bold uppercase text-[var(--primary)] hover:underline inline-flex items-center gap-1"
            >
              Open full explorer
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="relative mb-6">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Type a language (Python, Rust, Go) or organization (Django, CNCF, Zulip)..."
              aria-label="Search GSoC organizations"
              className="w-full h-12 pl-10 pr-4 border border-[var(--border-control)] bg-[var(--bg)] text-sm text-[var(--text)]"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {searchResults.map((org) => (
              <a
                key={org.id}
                href={org.website}
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-between gap-3 p-3.5 border border-[var(--border)] bg-[var(--bg)] hover:border-[var(--primary)] transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  {org.imageUrl ? (
                    <div
                      className="h-9 w-9 border border-[var(--border)] p-1 flex items-center justify-center shrink-0"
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
                    <div className="h-9 w-9 bg-[var(--brand-soft)] text-[var(--primary)] text-xs font-bold flex items-center justify-center shrink-0">
                      {org.name.slice(0, 2).toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-sm font-bold truncate group-hover:text-[var(--primary)]">
                      {org.name}
                    </p>
                    <p className="text-[11px] font-mono text-[var(--text-muted)] truncate">
                      {org.languages.slice(0, 2).join(" · ")}
                    </p>
                  </div>
                </div>
                <ExternalLink className="h-3.5 w-3.5 text-[var(--text-muted)] group-hover:text-[var(--primary)] shrink-0" />
              </a>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
