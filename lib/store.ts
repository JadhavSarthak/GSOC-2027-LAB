"use client";

import { create } from "zustand";
import { persist } from "zustand/middleware";
import type {
  Contribution,
  ProposalSection,
  RoadmapTask,
  StudentProfile,
} from "@/types";
import { generateRoadmap } from "@/lib/roadmap";
import { DEFAULT_PROPOSAL_SECTIONS } from "@/lib/proposal";

type ThemeMode = "light" | "dark";

interface PrepHubState {
  profile: StudentProfile | null;
  hasOnboarded: boolean;
  savedOrgIds: string[];
  roadmap: RoadmapTask[];
  contributions: Contribution[];
  proposalSections: ProposalSection[];
  theme: ThemeMode;

  setTheme: (theme: ThemeMode) => void;
  toggleTheme: () => void;
  completeOnboarding: (profile: StudentProfile) => void;
  toggleSaveOrg: (orgId: string) => void;
  toggleRoadmapTask: (taskId: string) => void;
  addContribution: (contribution: Omit<Contribution, "id">) => void;
  toggleContributionStatus: (id: string) => void;
  deleteContribution: (id: string) => void;
  updateProposalSection: (id: string, content: string) => void;
  toggleProposalSectionComplete: (id: string) => void;
  loadDemoData: () => void;
  resetAll: () => void;
}

const DEMO_PROFILE: StudentProfile = {
  name: "Aarav Mehta",
  year: "3rd Year B.Tech",
  languages: ["Python", "TypeScript", "JavaScript"],
  frameworks: ["Next.js", "Django", "React"],
  interests: ["Web Development", "Developer Tools", "Education"],
  githubUsername: "aarav-dev",
  weeklyHours: 14,
  targetYear: 2027,
};

const DEMO_CONTRIBUTIONS: Contribution[] = [
  {
    id: "c-1",
    organizationId: "zulip",
    type: "community-join",
    title: "Joined Zulip development community chat",
    url: "https://chat.zulip.org",
    date: "2026-12-18",
    status: "completed",
  },
  {
    id: "c-2",
    organizationId: "zulip",
    type: "documentation",
    title: "Fix broken setup link in contributor dev guide",
    url: "https://github.com/zulip/zulip/pull/1",
    date: "2026-12-22",
    status: "completed",
  },
  {
    id: "c-3",
    organizationId: "oppia",
    type: "issue",
    title: "Reproduced keyboard navigation bug on exploration editor",
    url: "https://github.com/oppia/oppia/issues/1",
    date: "2026-12-27",
    status: "pending",
  },
];

function createDemoRoadmap(): RoadmapTask[] {
  const base = generateRoadmap(DEMO_PROFILE);
  const doneIds = new Set(["w1-1", "w1-2", "w1-3", "w2-1"]);
  return base.map((task) => ({
    ...task,
    completed: doneIds.has(task.id),
  }));
}

export const usePrepHubStore = create<PrepHubState>()(
  persist(
    (set, get) => ({
      profile: DEMO_PROFILE,
      hasOnboarded: false,
      savedOrgIds: ["zulip", "oppia"],
      roadmap: createDemoRoadmap(),
      contributions: DEMO_CONTRIBUTIONS,
      proposalSections: DEFAULT_PROPOSAL_SECTIONS,
      theme: "light",

      setTheme: (theme) => set({ theme }),
      toggleTheme: () =>
        set((state) => ({ theme: state.theme === "light" ? "dark" : "light" })),

      completeOnboarding: (profile) =>
        set({
          profile,
          hasOnboarded: true,
          roadmap: generateRoadmap(profile),
        }),

      toggleSaveOrg: (orgId) =>
        set((state) => {
          const exists = state.savedOrgIds.includes(orgId);
          return {
            savedOrgIds: exists
              ? state.savedOrgIds.filter((id) => id !== orgId)
              : [...state.savedOrgIds, orgId],
          };
        }),

      toggleRoadmapTask: (taskId) =>
        set((state) => ({
          roadmap: state.roadmap.map((t) =>
            t.id === taskId ? { ...t, completed: !t.completed } : t
          ),
        })),

      addContribution: (contribution) =>
        set((state) => ({
          contributions: [
            {
              ...contribution,
              id: `c-${Date.now()}`,
            },
            ...state.contributions,
          ],
        })),

      toggleContributionStatus: (id) =>
        set((state) => ({
          contributions: state.contributions.map((c) =>
            c.id === id
              ? {
                  ...c,
                  status: c.status === "completed" ? "pending" : "completed",
                }
              : c
          ),
        })),

      deleteContribution: (id) =>
        set((state) => ({
          contributions: state.contributions.filter((c) => c.id !== id),
        })),

      updateProposalSection: (id, content) =>
        set((state) => ({
          proposalSections: state.proposalSections.map((s) =>
            s.id === id ? { ...s, content } : s
          ),
        })),

      toggleProposalSectionComplete: (id) =>
        set((state) => ({
          proposalSections: state.proposalSections.map((s) =>
            s.id === id ? { ...s, completed: !s.completed } : s
          ),
        })),

      loadDemoData: () =>
        set({
          profile: DEMO_PROFILE,
          hasOnboarded: true,
          savedOrgIds: ["zulip", "oppia", "django"],
          roadmap: createDemoRoadmap(),
          contributions: DEMO_CONTRIBUTIONS,
          proposalSections: DEFAULT_PROPOSAL_SECTIONS.map((s, idx) =>
            idx < 2
              ? {
                  ...s,
                  completed: true,
                  content:
                    idx === 0
                      ? "Improve keyboard navigation and accessibility workflows in Oppia's exploration editor so screen-reader and keyboard-only learners can author lessons without friction."
                      : "Currently, several toolbar controls in the exploration editor lack focus traps and ARIA labels, tracked across three open accessibility issues.",
                }
              : s
          ),
        }),

      resetAll: () =>
        set({
          profile: null,
          hasOnboarded: false,
          savedOrgIds: [],
          roadmap: generateRoadmap(null),
          contributions: [],
          proposalSections: DEFAULT_PROPOSAL_SECTIONS,
        }),
    }),
    {
      name: "gsoc-prep-hub-storage",
    }
  )
);
