export type PastProposalExample = {
  id: string;
  organization: string;
  year: number;
  author: string;
  title: string;
  summary: string;
  pdfUrl: string;
  sourceLabel: string;
  sampleSections: Record<string, string>;
};

export const PAST_PROPOSALS: PastProposalExample[] = [
  {
    id: "asyncapi-2024",
    organization: "AsyncAPI Initiative",
    year: 2024,
    author: "Mintu Gogoi",
    title: "AsyncAPI Tooling & Generator Enhancements (GSoC 2024)",
    summary:
      "Accepted GSoC 2024 proposal PDF demonstrating clear problem scoping, architecture diagrams, and week-by-week deliverables.",
    pdfUrl:
      "https://github.com/COPS-IITBHU/GSoC-Accepted-Proposals/blob/master/2024/AsyncAPI%20-%202024%20-%20Mintu%20Gogoi.pdf",
    sourceLabel: "Accepted Proposal PDF",
    sampleSections: {
      "title-abstract":
        "AsyncAPI Tooling & Generator Enhancements — Improving schema validation, template ergonomics, and developer workflows for event-driven APIs.",
      "problem-statement":
        "Contributors and API authors face friction when generating strongly-typed SDKs from AsyncAPI v3 specifications due to inconsistent template hooks and validation feedback.",
      "proposed-solution":
        "Introduce a modular generator pipeline with unified schema traversal, strict TypeScript/JavaScript template helpers, and automated snapshot tests.",
      "timeline-milestones":
        "Weeks 1–3: Schema parser & helper refactor. Weeks 4–6: Core generator templates & midterm evaluation. Weeks 7–10: CLI diagnostics & docs. Weeks 11–12: Final polish & tests.",
    },
  },
  {
    id: "cern-hsf-2023",
    organization: "CERN-HSF",
    year: 2023,
    author: "Somya Bansal",
    title: "High-Energy Physics Software & Analysis Tooling (GSoC 2023)",
    summary:
      "Accepted GSoC 2023 proposal PDF for CERN-HSF showcasing technical implementation depth, prior PR references, and realistic milestones.",
    pdfUrl:
      "https://github.com/COPS-IITBHU/GSoC-Accepted-Proposals/blob/master/2023/CERN%20HSF%20-%202023%20-%20Somya%20Bansal.pdf",
    sourceLabel: "Accepted Proposal PDF",
    sampleSections: {
      "title-abstract":
        "CERN-HSF Analysis Tooling — Extending high-throughput scientific data workflows with reproducible benchmarks and clean Python/C++ bindings.",
      "problem-statement":
        "Large-scale physics analysis pipelines require lower overhead when processing columnar datasets across distributed workers.",
      "proposed-solution":
        "Optimize the core data-loading routines, add zero-copy array views where supported, and validate accuracy against existing reference datasets.",
      "timeline-milestones":
        "Community Bonding: Benchmark suite setup. Phase 1: Core bindings & unit tests. Phase 2: Distributed execution & documentation.",
    },
  },
  {
    id: "kubevirt-2023",
    organization: "KubeVirt (CNCF) & NumFOCUS Reference",
    year: 2023,
    author: "Nithish Kartik",
    title: "Cloud-Native Virtualization & NumFOCUS GSoC 2025 Ideas",
    summary:
      "Accepted GSoC 2023 KubeVirt proposal PDF paired with NumFOCUS's official GSoC 2025 ideas list for benchmarking scientific & cloud proposals.",
    pdfUrl:
      "https://github.com/COPS-IITBHU/GSoC-Accepted-Proposals/blob/master/2023/Kubevirt%20-%202023%20-%20Nithish%20Kartik.pdf",
    sourceLabel: "Accepted Proposal PDF",
    sampleSections: {
      "title-abstract":
        "KubeVirt Control-Plane Reliability — Improving observability, test coverage, and declarative lifecycle handling for Kubernetes-native VMs.",
      "problem-statement":
        "Complex cluster state transitions can leave edge-case VM resources without clear status conditions or automated integration coverage.",
      "proposed-solution":
        "Implement deterministic status reconciliation checks, expose Prometheus metrics, and add end-to-end tests in CI.",
      "timeline-milestones":
        "Weeks 1–4: Controller reconciliation & metrics. Weeks 5–8: Integration tests & midterm review. Weeks 9–12: Documentation & final demo.",
    },
  },
];
