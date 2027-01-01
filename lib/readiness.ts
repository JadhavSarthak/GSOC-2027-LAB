import type {
  Contribution,
  ProposalSection,
  ReadinessBreakdown,
  RoadmapTask,
  StudentProfile,
} from "@/types";

export function calculateReadiness(
  profile: StudentProfile | null,
  contributions: Contribution[],
  tasks: RoadmapTask[],
  savedOrgIds: string[],
  proposalSections: ProposalSection[]
): ReadinessBreakdown {
  // 1. Programming fundamentals (max 20)
  let progScore = 0;
  if (profile) {
    progScore += Math.min(profile.languages.length * 6, 12);
    progScore += Math.min(profile.frameworks.length * 4, 8);
  }

  // 2. Git and GitHub familiarity (max 15)
  let gitScore = 0;
  if (profile?.githubUsername?.trim()) gitScore += 7;
  const gitTasksDone = tasks.filter((t) => t.category === "git" && t.completed).length;
  gitScore += Math.min(gitTasksDone * 4, 8);

  // 3. Open-source contribution history (max 20)
  const mergedPrs = contributions.filter((c) => c.type === "merged-pr").length;
  const otherPrsOrDocs = contributions.filter(
    (c) => c.type === "pull-request" || c.type === "documentation" || c.type === "issue"
  ).length;
  const contribScore = Math.min(mergedPrs * 8 + otherPrsOrDocs * 3, 20);

  // 4. Organization research (max 15)
  let orgScore = Math.min(savedOrgIds.length * 3, 9);
  const researchTasksDone = tasks.filter((t) => t.category === "research" && t.completed).length;
  orgScore += Math.min(researchTasksDone * 3, 6);

  // 5. Proposal readiness (max 20)
  const completedSections = proposalSections.filter((s) => s.completed).length;
  const proposalScore =
    proposalSections.length > 0
      ? Math.round((completedSections / proposalSections.length) * 20)
      : 0;

  // 6. Communication & community engagement (max 10)
  let commScore = 0;
  if (contributions.some((c) => c.type === "mentor-talk")) commScore += 6;
  if (contributions.some((c) => c.type === "community-join")) commScore += 4;
  commScore = Math.min(commScore, 10);

  const total = Math.min(
    progScore + gitScore + contribScore + orgScore + proposalScore + commScore,
    100
  );

  let band: ReadinessBreakdown["band"] = "Explorer";
  if (total >= 80) band = "Ready to apply";
  else if (total >= 60) band = "Candidate";
  else if (total >= 40) band = "Contributor";

  const strong: string[] = [];
  const needsWork: string[] = [];

  if (progScore >= 14) strong.push("Solid language & framework base");
  else needsWork.push("Add at least 2 languages and 1 framework to your profile");

  if (gitScore >= 11) strong.push("Git & GitHub workflow ready");
  else needsWork.push("Complete Git branching & setup tasks");

  if (mergedPrs >= 1) strong.push(`${mergedPrs} merged pull request${mergedPrs > 1 ? "s" : ""}`);
  else needsWork.push("No merged pull requests yet");

  if (savedOrgIds.length >= 2) strong.push(`${savedOrgIds.length} target organizations shortlisted`);
  else needsWork.push("Shortlist at least 2–3 target organizations");

  if (proposalScore >= 12) strong.push("Proposal outline is taking shape");
  else needsWork.push("Proposal outline incomplete");

  if (commScore >= 6) strong.push("Active mentor/community communication");
  else needsWork.push("Introduce yourself in an organization channel");

  let nextStep = "Start by completing Week 1 foundations and saving two matching organizations.";
  if (savedOrgIds.length === 0) {
    nextStep = "Browse the organization explorer and shortlist 2–3 organizations matching your stack.";
  } else if (mergedPrs === 0 && otherPrsOrDocs === 0) {
    nextStep = "Contribute one documentation or starter issue fix this week and log it in the tracker.";
  } else if (commScore < 6) {
    nextStep = "Join your top organization's community channel and share your first PR with a mentor.";
  } else if (proposalScore < 14) {
    nextStep = "Draft your proposal problem statement, technical implementation, and weekly timeline.";
  } else {
    nextStep = "Ask a mentor to review your proposal draft and complete the final review checklist.";
  }

  return {
    score: total,
    band,
    strong: strong.slice(0, 3),
    needsWork: needsWork.slice(0, 3),
    nextStep,
    categories: [
      { label: "Programming fundamentals", score: progScore, max: 20 },
      { label: "Git & GitHub", score: gitScore, max: 15 },
      { label: "Contributions", score: contribScore, max: 20 },
      { label: "Org research", score: orgScore, max: 15 },
      { label: "Proposal readiness", score: proposalScore, max: 20 },
      { label: "Community", score: commScore, max: 10 },
    ],
  };
}
