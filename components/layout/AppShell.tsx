"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Home,
  LayoutDashboard,
  Building2,
  GitPullRequest,
  FileText,
  BookOpen,
  Search,
  Sun,
  Moon,
  Menu,
  X,
  Compass,
  User,
} from "lucide-react";
import { usePrepHubStore } from "@/lib/store";
import { cn } from "@/lib/utils";

const NAV_ITEMS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/organizations", label: "Organizations", icon: Building2 },
  { href: "/tracker", label: "Tracker", icon: GitPullRequest },
  { href: "/proposal", label: "Proposal", icon: FileText },
  { href: "/resources", label: "Resources", icon: BookOpen },
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const { theme, toggleTheme, profile } = usePrepHubStore();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const handleGlobalSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = searchQuery.trim();
    if (!q) return;
    router.push(`/organizations?q=${encodeURIComponent(q)}`);
    setSearchQuery("");
  };

  return (
    <div className="min-h-screen flex flex-col bg-transparent text-[var(--text)]">
      {/* Top Bar */}
      <header className="sticky top-0 z-30 h-16 border-b border-[var(--border)] bg-[var(--surface)]">
        <div className="h-full px-4 lg:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden inline-flex items-center justify-center h-10 w-10 rounded-[8px] border border-[var(--border-control)] text-[var(--text)] hover:bg-[var(--surface-subtle)] transition-colors duration-100"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
            <Link href="/" className="flex items-center gap-2.5 font-semibold tracking-tight">
              <span className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] bg-[var(--primary)] text-[var(--on-primary)]">
                <Compass className="h-4 w-4" />
              </span>
              <span className="text-base font-bold">GSoC Prep Hub</span>
            </Link>
          </div>

          <form onSubmit={handleGlobalSearch} className="hidden md:flex flex-1 max-w-md mx-4">
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--text-muted)]" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search organizations, languages, or domains..."
                aria-label="Search organizations"
                className="w-full h-10 pl-9 pr-3 rounded-[8px] border border-[var(--border-control)] bg-[var(--bg)] text-sm text-[var(--text)] placeholder:text-[var(--text-muted)] focus:border-[var(--primary)]"
              />
            </div>
          </form>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
              className="inline-flex h-10 w-10 items-center justify-center rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)] cursor-pointer transition-colors duration-100 active:scale-[0.97]"
            >
              {theme === "light" ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
            </button>
            <Link
              href="/onboarding"
              className="inline-flex h-10 items-center gap-2 rounded-[8px] border border-[var(--border-control)] bg-[var(--surface)] px-3 text-sm font-medium text-[var(--text)] hover:bg-[var(--surface-subtle)] transition-colors duration-100"
            >
              <User className="h-4 w-4 text-[var(--primary)]" />
              <span className="hidden sm:inline max-w-[140px] truncate">
                {profile?.name || "Set profile"}
              </span>
            </Link>
          </div>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Desktop Sidebar (240px) */}
        <aside className="hidden lg:flex w-[240px] shrink-0 flex-col border-r border-[var(--border)] bg-[var(--surface)] p-4">
          <nav aria-label="Main navigation" className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => {
              const isActive =
                item.href === "/"
                  ? pathname === "/"
                  : pathname === item.href || pathname?.startsWith(`${item.href}/`);
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    "flex items-center gap-[10px] h-11 px-3 rounded-[8px] text-sm font-medium transition-colors duration-100 active:scale-[0.99]",
                    isActive
                      ? "bg-[var(--brand-soft)] text-[var(--primary)] border-l-[3px] border-[var(--primary)]"
                      : "text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                  )}
                >
                  <Icon className="h-[18px] w-[18px] shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="mt-auto pt-4 border-t border-[var(--border)]">
            <div className="rounded-[12px] bg-[var(--surface-subtle)] p-3 text-xs text-[var(--text-muted)]">
              <p className="font-semibold text-[var(--text)] mb-1">
                GSoC {profile?.targetYear ?? 2027}
              </p>
              <p>Keep your roadmap steady: 1 small PR beats 10 unread tabs.</p>
            </div>
          </div>
        </aside>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-40 lg:hidden bg-[var(--scrim)]"
            onClick={() => setMobileMenuOpen(false)}
          >
            <aside
              className="w-[240px] h-full bg-[var(--surface)] border-r border-[var(--border)] p-4 flex flex-col"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4 pb-3 border-b border-[var(--border)]">
                <span className="font-bold text-sm">Navigation</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1.5 rounded text-[var(--text-muted)] hover:text-[var(--text)]"
                  aria-label="Close menu"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <nav className="flex flex-col gap-1">
                {NAV_ITEMS.map((item) => {
                  const isActive = pathname === item.href;
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      onClick={() => setMobileMenuOpen(false)}
                      className={cn(
                        "flex items-center gap-[10px] h-11 px-3 rounded-[8px] text-sm font-medium",
                        isActive
                          ? "bg-[var(--brand-soft)] text-[var(--primary)] border-l-[3px] border-[var(--primary)]"
                          : "text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--surface-subtle)]"
                      )}
                    >
                      <Icon className="h-[18px] w-[18px] shrink-0" />
                      <span>{item.label}</span>
                    </Link>
                  );
                })}
              </nav>
            </aside>
          </div>
        )}

        {/* Main Content */}
        <main className="flex-1 min-w-0 p-4 sm:p-6 lg:p-8 max-w-[1400px] mx-auto w-full">
          {children}
        </main>
      </div>
    </div>
  );
}
