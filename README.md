# GSoC Prep Hub — GSoC 2027 Lab

> Your entire Google Summer of Code preparation workflow, in one place.

GSoC Prep Hub helps first-time and returning GSoC applicants discover matching organizations, track a personalized 4-week preparation roadmap, log contributions, and draft a structured proposal.

---

## Key Features

- **Home (`/`)**: Architectural grid landing page with an interactive 3D wireframe centerpiece, live organization search, and featured GSoC organizations strip.
- **Onboarding (`/onboarding`)**: 3-step baseline setup (languages, frameworks, domains, GitHub username, weekly hours) with a live `GSOC` dot-matrix GitHub streak preview, persisted in `localStorage`.
- **Dashboard (`/dashboard`)**:
  - **Season Timeline**: Animated GSoC 2027 timeline with a **"You are here"** marker.
  - **Readiness Score (0–100)**: Calculated across 6 weighted categories (`Explorer`, `Contributor`, `Candidate`, `Ready to apply`) with strengths, gaps, and your next step.
  - **4-Week Roadmap**: Interactive weekly tasks tailored to your stack.
  - **PR & Issue Log** + **Shortlisted Organizations** + **Daily Watch & Listen** (rotating YouTube videos & podcasts).
- **Organization Explorer (`/organizations`)**: Search and filter **514 GSoC organizations** by technology, domain, difficulty, first-time friendliness, and saved status, with logos, dev websites, and detail modals.
- **Contribution Tracker (`/tracker`)**: Log issues, pull requests, merged PRs, docs fixes, and mentor talks, with a **GitHub-style activity commit chart** through **March 2027** that turns red on active days.
- **Proposal Workspace (`/proposal`)**: 9-section proposal template with word-count guidance, review checklist, Markdown export, and **3 real past accepted GSoC proposal PDFs** to study or load as demos.
- **Resource Library (`/resources`)**: Curated GSoC guides, Git/GitHub tutorials, and daily rotating engineering media.

---

## Tech Stack

- **Framework**: Next.js 15 (App Router) + React 19 + TypeScript
- **Styling**: Tailwind CSS v4
- **Forms & Validation**: React Hook Form + Zod
- **State**: Zustand (`persist` to `localStorage`)
- **Icons & Motion**: Lucide React + Framer Motion + CSS GPU animations

---

## Run Locally

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

### Production Build

```bash
npm run build
npm run start
```
