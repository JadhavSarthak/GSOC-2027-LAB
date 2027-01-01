"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, Terminal } from "lucide-react";
import { Button } from "@/components/ui/Primitives";
import { ScrambleText } from "@/components/shared/ScrambleText";
import { GitHubGsocStreak } from "@/components/shared/GitHubGsocStreak";
import { usePrepHubStore } from "@/lib/store";
import { useToast } from "@/components/shared/ThemeProvider";
import { cn } from "@/lib/utils";

const LANGUAGES = [
  "Python",
  "TypeScript",
  "JavaScript",
  "Go",
  "C++",
  "C",
  "Rust",
  "Java",
  "Ruby",
];

const FRAMEWORKS = [
  "React",
  "Next.js",
  "Django",
  "Node.js",
  "Angular",
  "Vue",
  "PyTorch",
  "Rails",
];

const INTERESTS = [
  "Web Development",
  "Machine Learning",
  "Developer Tools",
  "Cloud & DevOps",
  "Education",
  "Systems & Compilers",
  "Data Science",
  "Security",
  "Climate & Science",
];

const YEARS = [
  "1st Year",
  "2nd Year",
  "3rd Year",
  "4th Year",
  "Master's / Grad",
  "Other",
];

const onboardingSchema = z.object({
  name: z.string().min(2, "Enter your name (at least 2 characters)."),
  year: z.string().min(1, "Select your college year."),
  languages: z.array(z.string()).min(1, "Select at least one programming language."),
  frameworks: z.array(z.string()),
  interests: z.array(z.string()).min(1, "Select at least one area of interest."),
  githubUsername: z.string().optional(),
  weeklyHours: z.coerce
    .number()
    .min(2, "Enter at least 2 hours per week.")
    .max(60, "Enter 60 hours or fewer."),
  targetYear: z.coerce.number().min(2025).max(2030),
});

type OnboardingFormValues = z.infer<typeof onboardingSchema>;

export default function OnboardingPage() {
  const router = useRouter();
  const { profile, completeOnboarding } = usePrepHubStore();
  const { showToast } = useToast();
  const [step, setStep] = useState<1 | 2 | 3>(1);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<OnboardingFormValues>({
    resolver: zodResolver(onboardingSchema),
    defaultValues: {
      name: profile?.name ?? "",
      year: profile?.year ?? "2nd Year",
      languages: profile?.languages ?? ["Python"],
      frameworks: profile?.frameworks ?? [],
      interests: profile?.interests ?? ["Web Development"],
      githubUsername: profile?.githubUsername ?? "",
      weeklyHours: profile?.weeklyHours ?? 10,
      targetYear: profile?.targetYear ?? 2027,
    },
  });

  const selectedLanguages = watch("languages");
  const selectedFrameworks = watch("frameworks");
  const selectedInterests = watch("interests");
  const githubUsername = watch("githubUsername");

  const toggleArrayValue = (
    field: "languages" | "frameworks" | "interests",
    value: string,
    current: string[]
  ) => {
    const next = current.includes(value)
      ? current.filter((v) => v !== value)
      : [...current, value];
    setValue(field, next, { shouldValidate: true });
  };

  const handleNextStep = async () => {
    if (step === 1) {
      const ok = await trigger(["name", "year", "languages"]);
      if (ok) setStep(2);
    } else if (step === 2) {
      const ok = await trigger(["interests"]);
      if (ok) setStep(3);
    }
  };

  const onSubmit = (data: OnboardingFormValues) => {
    completeOnboarding({
      ...data,
      githubUsername: data.githubUsername?.trim() || undefined,
    });
    showToast("Roadmap and Readiness Score updated.", "success");
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-transparent text-[var(--text)] py-8 px-4 sm:px-6 lg:px-10">
      <div className="max-w-[1320px] mx-auto">
        {/* Top bar */}
        <div className="flex items-center justify-between pb-6 mb-8 border-b border-[var(--border)]">
          <Link
            href="/"
            className="inline-flex items-center gap-2 text-xs font-mono uppercase tracking-wider text-[var(--text-muted)] hover:text-[var(--primary)]"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to home
          </Link>
          <div className="flex items-center gap-2.5 text-xs font-mono font-bold uppercase tracking-wider">
            <span className="inline-flex h-6 w-6 items-center justify-center bg-[var(--primary)] text-[var(--on-primary)]">
              G27
            </span>
            <span>GSOC 2027 LABS</span>
          </div>
        </div>

        {/* Two-column Labs-inspired Split Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* LEFT SIDE: GSOC 2027 Display + Animated GitHub Streak Graph */}
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 border border-[var(--border)] bg-[var(--surface)] px-3 py-1 text-xs font-mono uppercase tracking-widest text-[var(--primary)]">
              <Terminal className="h-3.5 w-3.5" />
              <span>[ 01 // CONTRIBUTOR_ONBOARDING ]</span>
            </div>

            <h1 className="text-[40px] sm:text-[54px] font-bold leading-[1.0] tracking-tight uppercase">
              <ScrambleText text="GSOC 2027" />
              <br />
              <span className="text-[var(--primary)]">
                <ScrambleText text="BUILD YOUR BASELINE" />
              </span>
            </h1>

            <p className="text-sm sm:text-base font-mono text-[var(--text-muted)] max-w-[46ch] leading-relaxed">
              Calibrate your skills, stack, and weekly pace. We turn your inputs into a 4-week
              execution roadmap and a live GSoC Readiness Score.
            </p>

            {/* Animated GitHub Streak Graph spelling "GSOC" in dots */}
            <GitHubGsocStreak username={githubUsername} />

            <div className="grid grid-cols-3 gap-3 text-xs font-mono">
              <div className="border border-[var(--border)] bg-[var(--surface)] p-3">
                <p className="text-[var(--text-muted)]">ORGS INDEXED</p>
                <p className="text-lg font-bold text-[var(--text)] mt-0.5 tabular-nums">514</p>
              </div>
              <div className="border border-[var(--border)] bg-[var(--surface)] p-3">
                <p className="text-[var(--text-muted)]">ROADMAP</p>
                <p className="text-lg font-bold text-[var(--primary)] mt-0.5">4 WEEKS</p>
              </div>
              <div className="border border-[var(--border)] bg-[var(--surface)] p-3">
                <p className="text-[var(--text-muted)]">STORAGE</p>
                <p className="text-lg font-bold text-[var(--text)] mt-0.5">LOCAL</p>
              </div>
            </div>
          </motion.div>

          {/* RIGHT SIDE: 3-Step Animated Onboarding Form */}
          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.25, ease: [0.2, 0.8, 0.2, 1] }}
            className="lg:col-span-6"
          >
            {/* Progress bar */}
            <div className="mb-4">
              <div className="flex items-center justify-between text-xs font-mono text-[var(--text-muted)] mb-2">
                <span>STEP 0{step} / 03</span>
                <span className="uppercase">
                  {step === 1 && "Skills & background"}
                  {step === 2 && "Frameworks & domains"}
                  {step === 3 && "Availability & target"}
                </span>
              </div>
              <div className="h-2 w-full bg-[var(--surface-subtle)] border border-[var(--border)] overflow-hidden">
                <motion.div
                  className="h-full bg-[var(--primary)]"
                  initial={false}
                  animate={{ width: `${(step / 3) * 100}%` }}
                  transition={{ duration: 0.22, ease: [0.2, 0.8, 0.2, 1] }}
                />
              </div>
            </div>

            {/* Form Panel with Labs corner markers */}
            <div className="relative border border-[var(--border)] bg-[var(--surface)] p-6 sm:p-8 shadow-[var(--shadow-md)]">
              <span aria-hidden="true" className="absolute top-0 left-0 h-3 w-3 border-t-2 border-l-2 border-[var(--primary)]" />
              <span aria-hidden="true" className="absolute top-0 right-0 h-3 w-3 border-t-2 border-r-2 border-[var(--primary)]" />
              <span aria-hidden="true" className="absolute bottom-0 left-0 h-3 w-3 border-b-2 border-l-2 border-[var(--primary)]" />
              <span aria-hidden="true" className="absolute bottom-0 right-0 h-3 w-3 border-b-2 border-r-2 border-[var(--primary)]" />

              <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
                <AnimatePresence mode="wait">
                  {step === 1 && (
                    <motion.div
                      key="step-1"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                      className="space-y-5"
                    >
                      <div>
                        <h2 className="text-2xl font-bold uppercase">Tell us your baseline</h2>
                        <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
                          Used to calculate your starting Readiness Score and Week 1–4 tasks.
                        </p>
                      </div>

                      <div>
                        <label htmlFor="name" className="block text-xs font-mono uppercase font-semibold mb-1.5">
                          Name or display name
                        </label>
                        <input
                          id="name"
                          type="text"
                          placeholder="e.g., Aarav Mehta"
                          {...register("name")}
                          className="w-full h-11 px-3 border border-[var(--border-control)] bg-[var(--bg)] text-sm"
                        />
                        {errors.name && (
                          <p className="text-xs text-[var(--status-closed)] mt-1">{errors.name.message}</p>
                        )}
                      </div>

                      <div>
                        <label htmlFor="year" className="block text-xs font-mono uppercase font-semibold mb-1.5">
                          College year
                        </label>
                        <select
                          id="year"
                          {...register("year")}
                          className="w-full h-11 px-3 border border-[var(--border-control)] bg-[var(--bg)] text-sm"
                        >
                          {YEARS.map((y) => (
                            <option key={y} value={y}>
                              {y}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <span className="block text-xs font-mono uppercase font-semibold mb-2">
                          Preferred programming languages
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {LANGUAGES.map((lang) => {
                            const active = selectedLanguages.includes(lang);
                            return (
                              <button
                                key={lang}
                                type="button"
                                onClick={() => toggleArrayValue("languages", lang, selectedLanguages)}
                                className={cn(
                                  "inline-flex items-center gap-1.5 h-9 px-3 text-xs font-mono border transition-colors cursor-pointer active:scale-[0.97]",
                                  active
                                    ? "border-[var(--primary)] bg-[var(--brand-soft)] text-[var(--primary)] font-bold"
                                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]"
                                )}
                              >
                                {active && <Check className="h-3.5 w-3.5" />}
                                {lang}
                              </button>
                            );
                          })}
                        </div>
                        {errors.languages && (
                          <p className="text-xs text-[var(--status-closed)] mt-1.5">
                            {errors.languages.message}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {step === 2 && (
                    <motion.div
                      key="step-2"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                      className="space-y-5"
                    >
                      <div>
                        <h2 className="text-2xl font-bold uppercase">Frameworks and domains</h2>
                        <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
                          Matches you with organizations that fit what you know or want to learn.
                        </p>
                      </div>

                      <div>
                        <span className="block text-xs font-mono uppercase font-semibold mb-2">
                          Familiar frameworks (optional)
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {FRAMEWORKS.map((fw) => {
                            const active = selectedFrameworks.includes(fw);
                            return (
                              <button
                                key={fw}
                                type="button"
                                onClick={() => toggleArrayValue("frameworks", fw, selectedFrameworks)}
                                className={cn(
                                  "inline-flex items-center gap-1.5 h-9 px-3 text-xs font-mono border transition-colors cursor-pointer active:scale-[0.97]",
                                  active
                                    ? "border-[var(--primary)] bg-[var(--brand-soft)] text-[var(--primary)] font-bold"
                                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]"
                                )}
                              >
                                {active && <Check className="h-3.5 w-3.5" />}
                                {fw}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div>
                        <span className="block text-xs font-mono uppercase font-semibold mb-2">
                          Areas of interest
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {INTERESTS.map((interest) => {
                            const active = selectedInterests.includes(interest);
                            return (
                              <button
                                key={interest}
                                type="button"
                                onClick={() => toggleArrayValue("interests", interest, selectedInterests)}
                                className={cn(
                                  "inline-flex items-center gap-1.5 h-9 px-3 text-xs font-mono border transition-colors cursor-pointer active:scale-[0.97]",
                                  active
                                    ? "border-[var(--primary)] bg-[var(--brand-soft)] text-[var(--primary)] font-bold"
                                    : "border-[var(--border)] bg-[var(--bg)] text-[var(--text-muted)] hover:text-[var(--text)]"
                                )}
                              >
                                {active && <Check className="h-3.5 w-3.5" />}
                                {interest}
                              </button>
                            );
                          })}
                        </div>
                        {errors.interests && (
                          <p className="text-xs text-[var(--status-closed)] mt-1.5">
                            {errors.interests.message}
                          </p>
                        )}
                      </div>
                    </motion.div>
                  )}

                  {step === 3 && (
                    <motion.div
                      key="step-3"
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.18, ease: [0.2, 0.8, 0.2, 1] }}
                      className="space-y-5"
                    >
                      <div>
                        <h2 className="text-2xl font-bold uppercase">Availability and target</h2>
                        <p className="text-xs font-mono text-[var(--text-muted)] mt-1">
                          Your responses stay in local storage — no account required.
                        </p>
                      </div>

                      <div>
                        <label htmlFor="githubUsername" className="block text-xs font-mono uppercase font-semibold mb-1.5">
                          GitHub username (optional)
                        </label>
                        <input
                          id="githubUsername"
                          type="text"
                          placeholder="e.g., octocat"
                          {...register("githubUsername")}
                          className="w-full h-11 px-3 border border-[var(--border-control)] bg-[var(--bg)] text-sm font-mono"
                        />
                        <p className="text-[11px] font-mono text-[var(--text-muted)] mt-1">
                          Updates the live GSOC streak preview on the left.
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label htmlFor="weeklyHours" className="block text-xs font-mono uppercase font-semibold mb-1.5">
                            Weekly available hours
                          </label>
                          <input
                            id="weeklyHours"
                            type="number"
                            min={2}
                            max={60}
                            {...register("weeklyHours")}
                            className="w-full h-11 px-3 border border-[var(--border-control)] bg-[var(--bg)] text-sm tabular-nums"
                          />
                          {errors.weeklyHours && (
                            <p className="text-xs text-[var(--status-closed)] mt-1">
                              {errors.weeklyHours.message}
                            </p>
                          )}
                        </div>

                        <div>
                          <label htmlFor="targetYear" className="block text-xs font-mono uppercase font-semibold mb-1.5">
                            Target GSoC year
                          </label>
                          <select
                            id="targetYear"
                            {...register("targetYear")}
                            className="w-full h-11 px-3 border border-[var(--border-control)] bg-[var(--bg)] text-sm tabular-nums"
                          >
                            <option value={2027}>2027</option>
                            <option value={2028}>2028</option>
                          </select>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>

                <div className="flex items-center justify-between pt-4 border-t border-[var(--border)]">
                  {step > 1 ? (
                    <Button
                      type="button"
                      variant="secondary"
                      onClick={() => setStep((s) => (s === 3 ? 2 : 1))}
                    >
                      <ArrowLeft className="h-4 w-4" />
                      Back
                    </Button>
                  ) : (
                    <div />
                  )}

                  {step < 3 ? (
                    <button
                      type="button"
                      onClick={handleNextStep}
                      className="btn-chamfer inline-flex items-center gap-2 h-10 px-6 bg-[var(--primary)] text-[var(--on-primary)] text-xs font-mono font-bold uppercase tracking-wider hover:bg-[var(--primary-hover)] cursor-pointer"
                    >
                      Continue
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="submit"
                      className="btn-chamfer inline-flex items-center gap-2 h-10 px-6 bg-[var(--primary)] text-[var(--on-primary)] text-xs font-mono font-bold uppercase tracking-wider hover:bg-[var(--primary-hover)] cursor-pointer"
                    >
                      Build my roadmap
                      <ArrowRight className="h-4 w-4" />
                    </button>
                  )}
                </div>
              </form>
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
