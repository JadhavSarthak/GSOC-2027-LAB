import type { ProposalSection } from "@/types";

export const DEFAULT_PROPOSAL_SECTIONS: ProposalSection[] = [
  {
    id: "title-abstract",
    number: 1,
    title: "Title and abstract",
    guidance: "State the exact project title, target organization, and a crisp 150-word summary of what you will build and why it matters.",
    recommendedWords: 150,
    content: "",
    completed: false,
  },
  {
    id: "problem-statement",
    number: 2,
    title: "Problem statement",
    guidance: "Describe the current limitation in the codebase or user workflow, citing specific GitHub issues, modules, or benchmarks.",
    recommendedWords: 250,
    content: "",
    completed: false,
  },
  {
    id: "proposed-solution",
    number: 3,
    title: "Proposed solution",
    guidance: "Explain your high-level architecture, design trade-offs considered, and how your solution integrates with existing modules.",
    recommendedWords: 350,
    content: "",
    completed: false,
  },
  {
    id: "technical-implementation",
    number: 4,
    title: "Technical implementation",
    guidance: "Detail APIs, schemas, algorithms, or UI components you will modify. Include pseudo-code or links to a small proof-of-concept PR.",
    recommendedWords: 500,
    content: "",
    completed: false,
  },
  {
    id: "timeline-milestones",
    number: 5,
    title: "Timeline and milestones",
    guidance: "Break down the 12-week coding period week by week, including community bonding, midterm evaluation, and buffer days.",
    recommendedWords: 350,
    content: "",
    completed: false,
  },
  {
    id: "deliverables",
    number: 6,
    title: "Deliverables",
    guidance: "List concrete, verifiable outputs: merged PRs, test coverage targets, documentation pages, and benchmark reports.",
    recommendedWords: 150,
    content: "",
    completed: false,
  },
  {
    id: "prior-experience",
    number: 7,
    title: "Prior experience",
    guidance: "Link your merged PRs to this organization first, followed by relevant coursework or open-source projects.",
    recommendedWords: 200,
    content: "",
    completed: false,
  },
  {
    id: "communication-plan",
    number: 8,
    title: "Communication plan",
    guidance: "Specify your timezone, weekly availability, preferred check-in cadence with mentors, and any exam or travel dates.",
    recommendedWords: 120,
    content: "",
    completed: false,
  },
  {
    id: "references",
    number: 9,
    title: "References",
    guidance: "Include links to relevant issues, design docs, mailing list threads, and external papers or specifications.",
    recommendedWords: 100,
    content: "",
    completed: false,
  },
];

export function exportProposalMarkdown(
  sections: ProposalSection[],
  studentName?: string,
  targetYear?: number
): string {
  const header = `# GSoC ${targetYear ?? new Date().getFullYear()} Proposal Draft\n\n**Applicant:** ${studentName || "Student Applicant"}\n\n---\n\n`;
  const body = sections
    .map(
      (s) =>
        `## ${s.number}. ${s.title}\n\n${
          s.content.trim() ? s.content.trim() : `_TODO: ${s.guidance}_`
        }\n`
    )
    .join("\n");
  return header + body;
}
