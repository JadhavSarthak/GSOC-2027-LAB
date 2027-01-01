import type { RoadmapTask, StudentProfile } from "@/types";

export function generateRoadmap(profile?: StudentProfile | null): RoadmapTask[] {
  const primaryLang = profile?.languages?.[0] ?? "your primary language";
  const primaryInterest = profile?.interests?.[0] ?? "your target domain";

  return [
    // Week 1 — Foundations
    {
      id: "w1-1",
      week: 1,
      title: "Complete Git branching and rebasing drill",
      description: "Practice creating feature branches, interactive rebasing, and resolving merge conflicts.",
      category: "git",
      completed: false,
    },
    {
      id: "w1-2",
      week: 1,
      title: `Read 3 ${primaryInterest} organization contribution guides`,
      description: "Study how issues are triaged, PRs are formatted, and tests are run locally.",
      category: "research",
      completed: false,
    },
    {
      id: "w1-3",
      week: 1,
      title: "Set up one local development environment",
      description: "Fork a target repository, install dependencies, and run the existing test suite.",
      category: "git",
      completed: false,
    },
    // Week 2 — First contribution
    {
      id: "w2-1",
      week: 2,
      title: `Find two good-first-issue tickets in ${primaryLang}`,
      description: "Verify the issues are unassigned and reproduce the behavior on your local branch.",
      category: "contribution",
      completed: false,
    },
    {
      id: "w2-2",
      week: 2,
      title: "Comment on one issue with a clear implementation plan",
      description: "Outline the files you plan to touch and ask maintainers if the approach aligns.",
      category: "contribution",
      completed: false,
    },
    {
      id: "w2-3",
      week: 2,
      title: "Submit one documentation or unit test pull request",
      description: "Keep your first PR small, well-tested, and strictly scoped to the issue.",
      category: "contribution",
      completed: false,
    },
    // Week 3 — Organization shortlist
    {
      id: "w3-1",
      week: 3,
      title: "Compare three saved organizations side by side",
      description: "Evaluate project ideas list, mentor responsiveness, and codebase fit.",
      category: "research",
      completed: false,
    },
    {
      id: "w3-2",
      week: 3,
      title: "Join your top organization's community channel",
      description: "Read pinned messages and recent discussions before introducing yourself.",
      category: "research",
      completed: false,
    },
    {
      id: "w3-3",
      week: 3,
      title: "Discuss a GSoC project idea with a potential mentor",
      description: "Share your PR link and ask clarifying questions about expected scope.",
      category: "contribution",
      completed: false,
    },
    // Week 4 — Proposal
    {
      id: "w4-1",
      week: 4,
      title: "Draft the full 9-section proposal outline",
      description: "Cover problem statement, technical design, deliverables, and weekly milestones.",
      category: "proposal",
      completed: false,
    },
    {
      id: "w4-2",
      week: 4,
      title: "Request early mentor feedback on your draft",
      description: "Share a clean readable draft at least 10 days before the submission deadline.",
      category: "proposal",
      completed: false,
    },
    {
      id: "w4-3",
      week: 4,
      title: "Complete final review checklist and export Markdown",
      description: "Verify links, timelines, deliverables, and proof-of-concept references.",
      category: "proposal",
      completed: false,
    },
  ];
}
