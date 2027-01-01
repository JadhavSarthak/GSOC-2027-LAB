export type StudentProfile = {
  name: string;
  year: string;
  languages: string[];
  frameworks: string[];
  interests: string[];
  githubUsername?: string;
  weeklyHours: number;
  targetYear: number;
};

export type Difficulty = "beginner" | "intermediate" | "advanced";

export type Organization = {
  id: string;
  name: string;
  tagline: string;
  description: string;
  website: string;
  gsocUrl?: string;
  repository: string;
  communityUrl?: string;
  imageUrl?: string;
  imageBgColor?: string;
  languages: string[];
  domains: string[];
  topics?: string[];
  difficulty: Difficulty;
  firstTimeFriendly: boolean;
  yearsParticipated: number[];
  yearProjectCounts?: Record<string, number>;
};

export type ContributionType =
  | "issue"
  | "pull-request"
  | "merged-pr"
  | "documentation"
  | "mentor-talk"
  | "community-join";

export type ContributionStatus = "pending" | "completed";

export type Contribution = {
  id: string;
  organizationId: string;
  type: ContributionType;
  title: string;
  url: string;
  date: string;
  status: ContributionStatus;
};

export type TaskCategory = "git" | "contribution" | "research" | "proposal";

export type RoadmapTask = {
  id: string;
  week: number;
  title: string;
  description: string;
  category: TaskCategory;
  completed: boolean;
};

export type ProposalSection = {
  id: string;
  number: number;
  title: string;
  guidance: string;
  recommendedWords: number;
  content: string;
  completed: boolean;
};

export type ReadinessBreakdown = {
  score: number;
  band: "Explorer" | "Contributor" | "Candidate" | "Ready to apply";
  strong: string[];
  needsWork: string[];
  nextStep: string;
  categories: {
    label: string;
    score: number;
    max: number;
  }[];
};

export type ResourceCategory =
  | "Official guides"
  | "Git & GitHub"
  | "Open-source etiquette"
  | "Proposal writing"
  | "Community communication"
  | "Past projects"
  | "Beginner issues";

export type ResourceItem = {
  id: string;
  title: string;
  description: string;
  category: ResourceCategory;
  url: string;
  source: string;
};

export type MediaItem = {
  id: string;
  type: "video" | "podcast";
  title: string;
  creator: string;
  duration: string;
  topic: string;
  description: string;
  url: string;
};
