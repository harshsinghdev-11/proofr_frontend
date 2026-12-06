"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertIcon,
  ArrowBackIcon,
  ArrowForwardIcon,
  CheckIcon,
  ChevronDownIcon,
  FilePdfIcon,
  CheckCircleIcon,
} from "@/components/Icons";
import { OnboardingHeader } from "@/components/OnboardingHeader";
import { useProofr } from "@/context/ProofrContext";

const SECTOR_OPTIONS = [
  { value: "devtools", label: "Developer Tools" },
  { value: "fintech", label: "Fintech" },
  { value: "edtech", label: "Edtech" },
  { value: "logistics", label: "Logistics" },
  { value: "b2b saas", label: "B2B SaaS" },
  { value: "ai", label: "Applied AI" },
];

const TOPIC_OPTIONS = [
  "Developer Infrastructure",
  "Payments & Fintech",
  "B2B SaaS",
  "Financial Literacy",
  "Supply Chain",
  "Product & Design Systems",
];

export default function QuestionsPage() {
  const router = useRouter();
  const {
    hydrated,
    mode,
    cvFile,
    cvFileMeta,
    manualProfile,
    preferences,
    setPreferences,
    questionMeta,
    setQuestionMeta,
  } = useProofr();

  const [companyFilterInput, setCompanyFilterInput] = useState(
    (preferences.companyNames ?? []).join(", ")
  );

  const selectedSectors = preferences.sectors ?? [];
  const selectedTopics = questionMeta.topics;

  const hasManualFacts =
    manualProfile.education.length > 0 ||
    manualProfile.companies.length > 0 ||
    manualProfile.skills.length > 0 ||
    manualProfile.interests.length > 0;

  const hasValidProfileSource =
    (mode === "cv" && Boolean(cvFile)) || (mode === "manual" && hasManualFacts);

  const toggleSector = (sector: string) => {
    const exists = selectedSectors.includes(sector);
    const next = exists
      ? selectedSectors.filter((s) => s !== sector)
      : [...selectedSectors, sector];
    setPreferences((prev) => ({ ...prev, sectors: next }));
  };

  const toggleTopic = (topic: string) => {
    const exists = selectedTopics.includes(topic);
    const next = exists
      ? selectedTopics.filter((t) => t !== topic)
      : [...selectedTopics, topic];
    setQuestionMeta((prev) => ({ ...prev, topics: next }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasValidProfileSource) return;

    const parsedCompanies = companyFilterInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setPreferences((prev) => ({
      ...prev,
      companyNames: parsedCompanies,
    }));

    router.push("/processing");
  };

  const handleSkip = () => {
    setPreferences({
      topK: 10,
      minScore: 0.0,
      useEmbedding: true,
      sectors: [],
      companyNames: [],
      excludeFounderIds: [],
    });
    if (hasValidProfileSource) {
      router.push("/processing");
    } else {
      router.push("/onboarding");
    }
  };

  const useEmbedding = preferences.useEmbedding ?? true;

  return (
    <div className="min-h-screen flex flex-col bg-surface-dim text-text-primary">
      <OnboardingHeader
        step={2}
        rightAction={{
          label: "Skip",
          onClick: handleSkip,
        }}
      />

      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        <div className="w-full max-w-2xl bg-surface border border-border rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-8">
          <div className="flex flex-col gap-2 border-b border-border-subtle pb-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <h1 className="font-headline text-headline-md sm:text-headline-lg text-text-primary tracking-tight">
                A few quick questions
              </h1>
              {hydrated && hasValidProfileSource && (
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-surface-dim border border-border font-body text-label-sm text-text-secondary self-start sm:self-auto max-w-full">
                  {mode === "cv" ? (
                    <FilePdfIcon className="w-3.5 h-3.5 text-secondary shrink-0" />
                  ) : (
                    <CheckCircleIcon className="w-3.5 h-3.5 text-success shrink-0" />
                  )}
                  <span className="truncate">
                    {mode === "cv"
                      ? cvFile?.name ?? cvFileMeta?.name
                      : "Manual profile ready"}
                  </span>
                </span>
              )}
            </div>
            <p className="font-body text-body-sm sm:text-body-md text-text-secondary">
              Tell us which founders and sectors you want to meet so we can rank every profile by
              real relevance.
            </p>
          </div>

          {hydrated && !hasValidProfileSource && (
            <div
              role="alert"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-lg border border-error/30 bg-error/5 text-error font-body text-body-sm"
            >
              <div className="flex items-center gap-2">
                <AlertIcon className="w-4 h-4 shrink-0" />
                <span>
                  No CV or profile details found yet. Return to Step 1 to attach your PDF or build
                  your profile.
                </span>
              </div>
              <Link
                href="/onboarding"
                className="shrink-0 px-4 py-1.5 rounded-full bg-neutral text-surface text-label-sm font-medium hover:opacity-90 text-center"
              >
                Go to Step 1
              </Link>
            </div>
          )}

          <form className="flex flex-col gap-7" onSubmit={handleSubmit}>
            {/* Question 1 */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-surface-container font-mono text-label-sm text-text-secondary flex items-center justify-center">
                    01
                  </span>
                  <label className="font-headline text-title-lg text-text-primary">
                    Which sectors are you hoping to connect in?
                  </label>
                </div>
                <span className="font-body text-label-sm text-text-muted">
                  {selectedSectors.length === 0
                    ? "All sectors included"
                    : `${selectedSectors.length} selected`}
                </span>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPreferences((prev) => ({ ...prev, sectors: [] }))}
                  className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-body text-body-sm font-medium transition-colors cursor-pointer ${
                    selectedSectors.length === 0
                      ? "bg-neutral text-surface shadow-xs"
                      : "bg-surface-container text-text-primary hover:bg-border"
                  }`}
                >
                  {selectedSectors.length === 0 && <CheckIcon className="w-3.5 h-3.5" />}
                  <span>All Sectors</span>
                </button>
                {SECTOR_OPTIONS.map((sector) => {
                  const active = selectedSectors.includes(sector.value);
                  return (
                    <button
                      key={sector.value}
                      type="button"
                      onClick={() => toggleSector(sector.value)}
                      data-selected={active}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-body text-body-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-neutral text-surface shadow-xs"
                          : "bg-surface-container text-text-primary hover:bg-border"
                      }`}
                    >
                      {active && <CheckIcon className="w-3.5 h-3.5" />}
                      <span>{sector.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Question 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="current-role"
                  className="font-body text-body-sm font-medium text-text-primary flex items-center gap-2"
                >
                  <span className="w-5 h-5 rounded-full bg-surface-container font-mono text-label-sm text-text-secondary inline-flex items-center justify-center">
                    02
                  </span>
                  <span>Your current role</span>
                </label>
                <input
                  id="current-role"
                  type="text"
                  value={questionMeta.currentRole}
                  onChange={(e) =>
                    setQuestionMeta((prev) => ({ ...prev, currentRole: e.target.value }))
                  }
                  placeholder="e.g. Backend Engineer, Product Designer"
                  className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 font-body text-body-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="top-k"
                  className="font-body text-body-sm font-medium text-text-primary"
                >
                  Founder matches to surface
                </label>
                <div className="relative">
                  <select
                    id="top-k"
                    value={preferences.topK ?? 10}
                    onChange={(e) =>
                      setPreferences((prev) => ({ ...prev, topK: Number(e.target.value) }))
                    }
                    className="w-full appearance-none bg-surface border border-border rounded-lg pl-4 pr-10 py-2.5 font-body text-body-sm text-text-primary focus:outline-none focus:border-neutral transition-colors cursor-pointer"
                  >
                    <option value={5}>Top 5 strongest matches</option>
                    <option value={10}>Top 10 matches (Recommended)</option>
                    <option value={20}>Top 20 matches</option>
                    <option value={50}>Up to 50 matches</option>
                  </select>
                  <ChevronDownIcon className="w-4 h-4 text-text-muted pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Question 3 */}
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-surface-container font-mono text-label-sm text-text-secondary flex items-center justify-center">
                  03
                </span>
                <label className="font-headline text-title-lg text-text-primary">
                  Topics &amp; domains that matter most
                </label>
              </div>
              <div className="flex flex-wrap gap-2">
                {TOPIC_OPTIONS.map((topic) => {
                  const active = selectedTopics.includes(topic);
                  return (
                    <button
                      key={topic}
                      type="button"
                      onClick={() => toggleTopic(topic)}
                      data-selected={active}
                      className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full font-body text-body-sm font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-neutral text-surface shadow-xs"
                          : "bg-surface-container text-text-primary hover:bg-border"
                      }`}
                    >
                      {active && <CheckIcon className="w-3.5 h-3.5" />}
                      <span>{topic}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Optional Advanced Preferences */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-5 border-t border-border-subtle">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="company-allowlist"
                  className="font-body text-body-sm font-medium text-text-primary"
                >
                  Specific target companies (optional)
                </label>
                <input
                  id="company-allowlist"
                  type="text"
                  value={companyFilterInput}
                  onChange={(e) => setCompanyFilterInput(e.target.value)}
                  placeholder="e.g. Compilelane, RupeeStack"
                  className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 font-body text-body-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
                />
              </div>

              <div className="flex flex-col justify-between gap-1.5">
                <span className="font-body text-body-sm font-medium text-text-primary">
                  Ranking engine
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={useEmbedding}
                  onClick={() =>
                    setPreferences((prev) => ({
                      ...prev,
                      useEmbedding: !useEmbedding,
                    }))
                  }
                  className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 flex items-center justify-between gap-3 text-left hover:border-neutral transition-colors cursor-pointer"
                >
                  <span className="font-body text-body-sm text-text-primary truncate">
                    {useEmbedding ? "Fact + Semantic AI" : "Exact Fact Overlap"}
                  </span>
                  <span
                    className={`w-10 h-5 rounded-full p-0.5 transition-colors shrink-0 flex items-center ${
                      useEmbedding ? "bg-success justify-end" : "bg-border justify-start"
                    }`}
                  >
                    <span className="w-4 h-4 rounded-full bg-surface shadow-xs" />
                  </span>
                </button>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border">
              <Link
                href="/onboarding"
                className="font-body text-body-sm text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
              >
                <ArrowBackIcon className="w-4 h-4" />
                <span>Back</span>
              </Link>
              <button
                type="submit"
                disabled={!hasValidProfileSource}
                className="w-full sm:w-auto justify-center bg-neutral text-surface hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed rounded-full py-3 px-8 font-body text-body-sm font-medium transition-opacity flex items-center gap-2 cursor-pointer shadow-sm"
              >
                <span>Find Relevant Profiles</span>
                <ArrowForwardIcon className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
