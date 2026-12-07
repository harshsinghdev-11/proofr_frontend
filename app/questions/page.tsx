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

export default function QuestionsPage() {
  const router = useRouter();
  const {
    hydrated,
    mode,
    cvFile,
    cvFileMeta,
    manualProfile,
    setManualProfile,
    preferences,
    setPreferences,
    questionMeta,
    setQuestionMeta,
  } = useProofr();

  const [companyFilterInput, setCompanyFilterInput] = useState(
    (preferences.companyNames ?? []).join(", ")
  );

  const selectedSectors = preferences.sectors ?? [];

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasValidProfileSource) return;

    const parsedCompanies = companyFilterInput
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    setPreferences((prev) => ({
      ...prev,
      minScore: 0,
      useEmbedding: true,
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
        <div className="w-full max-w-2xl bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-7">
          <div className="flex flex-col gap-2 border-b border-border-subtle pb-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <h1 className="font-headline text-[26px] sm:text-[30px] font-bold text-text-primary tracking-tight">
                Focus your matches
              </h1>
              {hydrated && hasValidProfileSource && (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-surface-dim border border-border font-body text-[12px] text-text-secondary self-start sm:self-auto max-w-full">
                  {mode === "cv" && <FilePdfIcon className="w-3.5 h-3.5 text-secondary shrink-0" />}
                  <span className="truncate">
                    {mode === "cv"
                      ? cvFile?.name ?? cvFileMeta?.name
                      : manualProfile.fullName || "Manual profile"}
                  </span>
                </span>
              )}
            </div>
            <p className="font-body text-[15px] text-text-secondary">
              Optional filters to narrow down which founders appear first.
            </p>
          </div>

          {hydrated && !hasValidProfileSource && (
            <div
              role="alert"
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-4 py-3 rounded-lg border border-error/30 bg-error/5 text-error font-body text-[14px]"
            >
              <div className="flex items-center gap-2">
                <AlertIcon className="w-4 h-4 shrink-0" />
                <span>Add your PDF resume or profile details in Step 1 first.</span>
              </div>
              <Link
                href="/onboarding"
                className="shrink-0 px-4 py-1.5 rounded-full bg-neutral text-surface text-[12px] font-medium hover:opacity-90 text-center"
              >
                Go to Step 1
              </Link>
            </div>
          )}

          <form className="flex flex-col gap-7" onSubmit={handleSubmit}>
            {/* Question 1: Sectors */}
            <div className="flex flex-col gap-3">
              <div className="flex items-baseline justify-between gap-2 flex-wrap">
                <label className="font-headline text-[17px] font-semibold text-text-primary">
                  Which sectors are you interested in?
                </label>
                <span className="font-body text-[12px] text-text-muted">
                  {selectedSectors.length === 0
                    ? "All sectors"
                    : `${selectedSectors.length} selected`}
                </span>
              </div>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setPreferences((prev) => ({ ...prev, sectors: [] }))}
                  className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-body text-[13px] font-medium transition-colors cursor-pointer ${
                    selectedSectors.length === 0
                      ? "bg-neutral text-surface"
                      : "bg-surface-container text-text-primary hover:bg-border"
                  }`}
                >
                  {selectedSectors.length === 0 && <CheckIcon className="w-3.5 h-3.5" />}
                  <span>All sectors</span>
                </button>
                {SECTOR_OPTIONS.map((sector) => {
                  const active = selectedSectors.includes(sector.value);
                  return (
                    <button
                      key={sector.value}
                      type="button"
                      onClick={() => toggleSector(sector.value)}
                      data-selected={active}
                      className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-body text-[13px] font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-neutral text-surface"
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

            {/* Question 2: Target companies & shortlist size */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="company-allowlist"
                  className="font-body text-[14px] font-medium text-text-primary"
                >
                  Specific companies (optional)
                </label>
                <input
                  id="company-allowlist"
                  type="text"
                  value={companyFilterInput}
                  onChange={(e) => setCompanyFilterInput(e.target.value)}
                  placeholder="e.g. Razorpay, Compilelane"
                  className="w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 font-body text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="top-k"
                  className="font-body text-[14px] font-medium text-text-primary"
                >
                  Shortlist size
                </label>
                <div className="relative">
                  <select
                    id="top-k"
                    value={preferences.topK ?? 10}
                    onChange={(e) =>
                      setPreferences((prev) => ({ ...prev, topK: Number(e.target.value) }))
                    }
                    className="w-full appearance-none bg-surface border border-border rounded-lg pl-3.5 pr-9 py-2.5 font-body text-[14px] text-text-primary focus:outline-none focus:border-neutral transition-colors cursor-pointer"
                  >
                    <option value={5}>Top 5 founders</option>
                    <option value={10}>Top 10 founders</option>
                    <option value={20}>Top 20 founders</option>
                  </select>
                  <ChevronDownIcon className="w-4 h-4 text-text-muted pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>
            </div>

            {/* Question 3: Honest email sign-off details */}
            <div className="pt-5 border-t border-border-subtle flex flex-col gap-3">
              <div>
                <span className="font-headline text-[16px] font-semibold text-text-primary block">
                  For your email sign-off (optional)
                </span>
                <span className="font-body text-[13px] text-text-secondary">
                  Used to pre-fill your name and intro when writing to founders.
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="sender-name"
                    className="font-body text-[13px] font-medium text-text-primary"
                  >
                    Your name
                  </label>
                  <input
                    id="sender-name"
                    type="text"
                    value={manualProfile.fullName ?? ""}
                    onChange={(e) =>
                      setManualProfile((prev) => ({ ...prev, fullName: e.target.value }))
                    }
                    placeholder="e.g. Harsh Singh"
                    className="w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 font-body text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label
                    htmlFor="current-role"
                    className="font-body text-[13px] font-medium text-text-primary"
                  >
                    Current role or goal
                  </label>
                  <input
                    id="current-role"
                    type="text"
                    value={questionMeta.currentRole}
                    onChange={(e) =>
                      setQuestionMeta((prev) => ({ ...prev, currentRole: e.target.value }))
                    }
                    placeholder="e.g. Backend Engineer, CS Grad"
                    className="w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 font-body text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
                  />
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border">
              <Link
                href="/onboarding"
                className="font-body text-[14px] text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
              >
                <ArrowBackIcon className="w-4 h-4" />
                <span>Back</span>
              </Link>
              <button
                type="submit"
                disabled={!hasValidProfileSource}
                className="w-full sm:w-auto justify-center bg-neutral text-surface hover:opacity-90 disabled:opacity-40 disabled:cursor-not-allowed rounded-full py-3 px-7 font-body text-[14px] font-medium transition-opacity flex items-center gap-2 cursor-pointer"
              >
                <span>Find matching founders</span>
                <ArrowForwardIcon className="w-4 h-4" />
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
