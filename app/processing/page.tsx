"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertIcon,
  ArrowBackIcon,
  CheckCircleIcon,
  ProofrMark,
} from "@/components/Icons";
import { OnboardingHeader } from "@/components/OnboardingHeader";
import { useProofr } from "@/context/ProofrContext";
import {
  ApiClientError,
  matchWithCv,
  matchWithManualProfile,
} from "@/lib/api";
import { DEMO_MATCH_RESPONSE } from "@/lib/demoData";

type StageStatus = "pending" | "active" | "done";

export default function ProcessingPage() {
  const router = useRouter();
  const {
    hydrated,
    mode,
    cvFile,
    cvFileMeta,
    manualProfile,
    preferences,
    questionMeta,
    setMatchResult,
  } = useProofr();

  const [activeStageIndex, setActiveStageIndex] = useState(0);
  const [errorState, setErrorState] = useState<{
    code: string;
    message: string;
  } | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [completed, setCompleted] = useState(false);
  const hasTriggeredRef = useRef(false);

  const stages =
    mode === "cv"
      ? [
          "Uploading PDF and extracting document structure",
          "Normalizing education, companies, skills & interests",
          preferences.useEmbedding ?? true
            ? "Generating semantic profile embeddings"
            : "Skipping semantic embeddings (exact fact mode)",
          "Scoring founder overlaps & assembling match evidence",
        ]
      : [
          "Validating structured profile facts",
          preferences.useEmbedding ?? true
            ? "Computing semantic profile embeddings"
            : "Preparing exact token matchers",
          "Filtering candidates by sector & preferences",
          "Ranking relevant founders with overlap evidence",
        ];

  const runMatching = useCallback(async () => {
    const hasManualFacts =
      manualProfile.education.length > 0 ||
      manualProfile.companies.length > 0 ||
      manualProfile.skills.length > 0 ||
      manualProfile.interests.length > 0;

    if (mode === "cv" && !cvFile) {
      setErrorState({
        code: "profile_source_missing",
        message: cvFileMeta
          ? `Your PDF (${cvFileMeta.name}) needs to be re-attached after a page refresh.`
          : "No PDF CV was attached. Please upload your CV or build a profile.",
      });
      return;
    }

    if (mode === "manual" && !hasManualFacts) {
      setErrorState({
        code: "profile_facts_empty",
        message: "Please enter at least one skill, company, education, or interest first.",
      });
      return;
    }

    setErrorState(null);
    setIsRunning(true);
    setCompleted(false);
    setActiveStageIndex(0);

    const timer1 = window.setTimeout(() => setActiveStageIndex(1), 450);
    const timer2 = window.setTimeout(() => setActiveStageIndex(2), 950);
    const timer3 = window.setTimeout(() => setActiveStageIndex(3), 1450);

    try {
      let response;
      if (mode === "cv" && cvFile) {
        response = await matchWithCv({
          file: cvFile,
          preferences,
        });
      } else {
        const enrichedInterests = [...manualProfile.interests];
        for (const topic of questionMeta.topics) {
          if (
            !enrichedInterests.some((i) => i.toLowerCase() === topic.toLowerCase())
          ) {
            enrichedInterests.push(topic);
          }
        }
        const enrichedCompanies = [...manualProfile.companies];
        if (
          questionMeta.currentRole.trim() &&
          !enrichedCompanies.some(
            (c) => c.toLowerCase() === questionMeta.currentRole.trim().toLowerCase()
          )
        ) {
          enrichedCompanies.unshift(questionMeta.currentRole.trim());
        }

        response = await matchWithManualProfile({
          manualProfile: {
            ...manualProfile,
            companies: enrichedCompanies,
            interests: enrichedInterests,
          },
          preferences,
        });
      }

      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
      window.clearTimeout(timer3);

      setActiveStageIndex(stages.length);
      setCompleted(true);
      setMatchResult(response, false);

      window.setTimeout(() => {
        router.push("/dashboard");
      }, 450);
    } catch (err) {
      window.clearTimeout(timer1);
      window.clearTimeout(timer2);
      window.clearTimeout(timer3);

      if (err instanceof ApiClientError) {
        setErrorState({ code: err.code, message: err.message });
      } else {
        setErrorState({
          code: "unknown_error",
          message: "Unexpected error while computing founder matches.",
        });
      }
      setIsRunning(false);
    }
  }, [
    cvFile,
    cvFileMeta,
    manualProfile,
    mode,
    preferences,
    questionMeta.currentRole,
    questionMeta.topics,
    router,
    setMatchResult,
    stages.length,
  ]);

  useEffect(() => {
    if (!hydrated || hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;
    runMatching();
  }, [hydrated, runMatching]);

  const handleUseDemo = () => {
    setMatchResult(DEMO_MATCH_RESPONSE, true);
    router.push("/dashboard");
  };

  const progressPct = errorState
    ? Math.max(15, activeStageIndex * 25)
    : completed
    ? 100
    : Math.min(90, (activeStageIndex + 1) * 22);

  return (
    <div className="min-h-screen flex flex-col bg-surface-dim text-text-primary">
      <OnboardingHeader step={3} />

      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        <div className="w-full max-w-xl bg-surface border border-border rounded-xl overflow-hidden shadow-sm flex flex-col">
          {/* Top signal progress bar */}
          <div className="w-full h-1.5 bg-surface-container">
            <div
              className={`h-full transition-all duration-500 ${
                errorState
                  ? "bg-error"
                  : completed
                  ? "bg-success"
                  : "bg-gradient-to-r from-secondary to-accent"
              }`}
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <div className="p-6 sm:p-10 flex flex-col gap-7">
            {/* Status Visual */}
            <div className="flex flex-col items-center text-center gap-4">
              <div className="relative w-20 h-20 flex items-center justify-center">
                {!errorState && !completed && (
                  <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-secondary/30 to-accent/30 animate-pulse-ring" />
                )}
                <div
                  className={`relative w-16 h-16 rounded-full flex items-center justify-center border ${
                    errorState
                      ? "bg-error/10 border-error/30 text-error"
                      : completed
                      ? "bg-success/10 border-success/30 text-success"
                      : "bg-neutral text-surface border-neutral"
                  }`}
                >
                  {errorState ? (
                    <AlertIcon className="w-7 h-7" />
                  ) : completed ? (
                    <CheckCircleIcon className="w-7 h-7" />
                  ) : (
                    <ProofrMark className="w-7 h-7" />
                  )}
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <span className="font-mono text-label-sm text-text-muted uppercase tracking-wider">
                  {errorState
                    ? "Pipeline Interrupted"
                    : completed
                    ? "100% Complete"
                    : `Matching · ${progressPct}%`}
                </span>
                <h1 className="font-headline text-headline-sm sm:text-headline-md text-text-primary tracking-tight">
                  {errorState
                    ? "We hit a snag matching profiles"
                    : completed
                    ? "Matches ready"
                    : "Processing profile matches"}
                </h1>
                <p className="font-body text-body-sm text-text-secondary max-w-md mx-auto">
                  {errorState
                    ? "Review the issue below to retry or adjust your profile source."
                    : completed
                    ? "Opening your ranked founder dashboard..."
                    : mode === "cv"
                    ? `Analyzing ${cvFile?.name ?? "your PDF CV"} against founder profiles.`
                    : "Comparing your background & preferences against founder profiles."}
                </p>
              </div>
            </div>

            {/* Pipeline Stages */}
            <ol className="flex flex-col gap-2.5 border-t border-b border-border py-5">
              {stages.map((label, idx) => {
                let status: StageStatus = "pending";
                if (completed || idx < activeStageIndex) status = "done";
                else if (idx === activeStageIndex && isRunning && !errorState) status = "active";

                return (
                  <li
                    key={label}
                    className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors ${
                      status === "active"
                        ? "bg-surface-dim border border-border"
                        : "border border-transparent"
                    }`}
                  >
                    <div className="w-5 h-5 flex items-center justify-center shrink-0">
                      {status === "done" ? (
                        <CheckCircleIcon className="w-5 h-5 text-success" />
                      ) : status === "active" ? (
                        <span className="w-4 h-4 rounded-full border-2 border-secondary border-t-transparent animate-spin" />
                      ) : (
                        <span className="w-2.5 h-2.5 rounded-full bg-border" />
                      )}
                    </div>
                    <span
                      className={`font-body text-body-sm ${
                        status === "pending"
                          ? "text-text-muted"
                          : status === "active"
                          ? "text-text-primary font-medium"
                          : "text-text-secondary"
                      }`}
                    >
                      {label}
                    </span>
                  </li>
                );
              })}
            </ol>

            {/* Error Recovery Panel */}
            {errorState ? (
              <div className="flex flex-col gap-4">
                <div
                  role="alert"
                  className="rounded-lg border border-error/30 bg-error/5 p-4 flex flex-col gap-1"
                >
                  <span className="font-mono text-label-sm text-error uppercase tracking-wide">
                    {errorState.code}
                  </span>
                  <p className="font-body text-body-sm text-text-primary">{errorState.message}</p>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3">
                  <Link
                    href="/onboarding"
                    className="font-body text-body-sm text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
                  >
                    <ArrowBackIcon className="w-4 h-4" />
                    <span>Edit profile / CV</span>
                  </Link>

                  <div className="flex flex-wrap items-center gap-2">
                    {errorState.code === "network_error" && (
                      <button
                        type="button"
                        onClick={handleUseDemo}
                        className="px-4 py-2 rounded-full border border-border bg-surface hover:bg-surface-container font-body text-body-sm font-medium text-text-primary transition-colors cursor-pointer"
                      >
                        Preview Sample Matches
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => runMatching()}
                      className="px-6 py-2 rounded-full bg-neutral text-surface hover:opacity-90 font-body text-body-sm font-medium transition-opacity cursor-pointer"
                    >
                      Retry Match
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex items-center justify-between text-label-sm text-text-muted">
                <span>POST /api/v1/match</span>
                <Link href="/questions" className="hover:text-text-primary transition-colors">
                  Adjust preferences
                </Link>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
