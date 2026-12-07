"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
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

export default function ProcessingPage() {
  const {
    hydrated,
    mode,
    cvFile,
    cvFileMeta,
    manualProfile,
    preferences,
    setMatchResult,
  } = useProofr();

  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [errorState, setErrorState] = useState<{
    message: string;
    isColdStart: boolean;
  } | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [completed, setCompleted] = useState(false);

  const hasTriggeredRef = useRef(false);
  const abortRef = useRef<AbortController | null>(null);

  const runMatching = useCallback(async () => {
    const hasManualFacts =
      manualProfile.education.length > 0 ||
      manualProfile.companies.length > 0 ||
      manualProfile.skills.length > 0 ||
      manualProfile.interests.length > 0;

    if (mode === "cv" && !cvFile) {
      setErrorState({
        message: cvFileMeta
          ? `Please re-select ${cvFileMeta.name} before matching.`
          : "No PDF resume was attached. Go back to upload your resume or build a profile.",
        isColdStart: false,
      });
      return;
    }

    if (mode === "manual" && !hasManualFacts) {
      setErrorState({
        message: "Add at least one skill, company, school, or interest first.",
        isColdStart: false,
      });
      return;
    }

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    setErrorState(null);
    setIsRunning(true);
    setCompleted(false);
    setElapsedSeconds(0);

    const intervalId = window.setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);

    try {
      let response;
      if (mode === "cv" && cvFile) {
        response = await matchWithCv({
          file: cvFile,
          preferences,
          signal: controller.signal,
        });
      } else {
        response = await matchWithManualProfile({
          manualProfile,
          preferences,
          signal: controller.signal,
        });
      }

      window.clearInterval(intervalId);
      setCompleted(true);
      setIsRunning(false);
      setMatchResult(response, false);

      window.setTimeout(() => {
        window.location.assign(
          new URL("/dashboard", window.location.origin).toString()
        );
      }, 400);
    } catch (err) {
      window.clearInterval(intervalId);
      if (err instanceof DOMException && err.name === "AbortError") {
        return;
      }

      setErrorState({
        message:
          "This service runs on a free hosting plan, which means today's GPU quota has officially tapped out. Even bootstrapped AI needs a nap — check out the sample matches below or try again once the daily quota resets.",
        isColdStart: err instanceof ApiClientError ? err.isColdStart : false,
      });
      setIsRunning(false);
    }
  }, [
    cvFile,
    cvFileMeta,
    manualProfile,
    mode,
    preferences,
    setMatchResult,
  ]);

  useEffect(() => {
    if (!hydrated || hasTriggeredRef.current) return;
    hasTriggeredRef.current = true;
    runMatching();

    return () => {
      abortRef.current?.abort();
    };
  }, [hydrated, runMatching]);

  const handleUseDemo = () => {
    setMatchResult(DEMO_MATCH_RESPONSE, true);
    window.location.assign(
      new URL("/dashboard", window.location.origin).toString()
    );
  };

  const statusHeadline = errorState
    ? errorState.isColdStart
      ? "Today’s free compute quota is tapped out"
      : errorState.message.includes("free hosting plan")
      ? "Today’s free compute quota is tapped out"
      : "Profile attachment needed"
    : completed
    ? "Matches ready"
    : "Finding your founder matches";

  const statusBody = errorState
    ? errorState.message
    : completed
    ? "Opening your shortlist..."
    : elapsedSeconds >= 4
    ? "Waking up the matching server and comparing profiles. First runs usually take 15–30 seconds."
    : mode === "cv"
    ? `Reading ${cvFile?.name ?? "your resume"} and comparing against founders.`
    : "Comparing your profile against founders.";

  return (
    <div className="min-h-screen flex flex-col bg-surface-dim text-text-primary">
      <OnboardingHeader step={3} />

      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        <div className="w-full max-w-xl bg-surface border border-border rounded-2xl p-6 sm:p-10 shadow-sm flex flex-col gap-8">
          {/* Status Header */}
          <div className="flex flex-col items-center text-center gap-4">
            <div className="relative w-14 h-14 flex items-center justify-center">
              {!errorState && !completed && (
                <span
                  aria-hidden="true"
                  className="absolute inset-0 rounded-full border-2 border-border border-t-neutral animate-spin"
                />
              )}
              <div
                className={`relative w-12 h-12 rounded-full flex items-center justify-center border ${
                  errorState
                    ? "bg-error/10 border-error/30 text-error"
                    : completed
                    ? "bg-success/10 border-success/30 text-success"
                    : "bg-neutral text-surface border-neutral"
                }`}
              >
                {errorState ? (
                  <AlertIcon className="w-6 h-6" />
                ) : completed ? (
                  <CheckCircleIcon className="w-6 h-6" />
                ) : (
                  <ProofrMark className="w-6 h-6" />
                )}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-[24px] sm:text-[28px] font-bold text-text-primary tracking-tight">
                {statusHeadline}
              </h1>
              <p className="font-body text-[14px] sm:text-[15px] text-text-secondary max-w-md mx-auto leading-relaxed">
                {statusBody}
              </p>
              {!errorState && !completed && (
                <span className="font-mono text-[12px] text-text-muted tabular-nums pt-1">
                  Elapsed: {elapsedSeconds}s
                </span>
              )}
            </div>
          </div>

          {/* Incoming Match Skeleton Preview OR Error Actions */}
          {!errorState ? (
            <div className="flex flex-col gap-2.5 pt-2 border-t border-border-subtle" aria-hidden="true">
              {[1, 2, 3].map((row) => (
                <div
                  key={row}
                  className="p-3.5 rounded-xl bg-surface-dim border border-border-subtle flex items-center justify-between gap-4"
                >
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <div
                      className={`w-9 h-9 rounded-full shrink-0 ${
                        completed ? "bg-success/15" : "bg-surface-container animate-pulse"
                      }`}
                    />
                    <div className="flex flex-col gap-1.5 flex-1">
                      <div
                        className={`h-3.5 rounded bg-surface-container ${
                          row === 1 ? "w-40" : row === 2 ? "w-32" : "w-36"
                        } ${completed ? "" : "animate-pulse"}`}
                      />
                      <div
                        className={`h-2.5 rounded bg-surface-container/80 ${
                          row === 1 ? "w-56" : row === 2 ? "w-44" : "w-48"
                        } ${completed ? "" : "animate-pulse"}`}
                      />
                    </div>
                  </div>
                  <div
                    className={`h-6 w-20 rounded-md bg-surface-container shrink-0 ${
                      completed ? "" : "animate-pulse"
                    }`}
                  />
                </div>
              ))}
              <div className="flex items-center justify-between pt-2 text-[12px] text-text-muted">
                <span>
                  {preferences.sectors && preferences.sectors.length > 0
                    ? `Sectors: ${preferences.sectors.join(", ")}`
                    : "All sectors"}
                </span>
                <Link href="/questions" className="hover:text-text-primary transition-colors">
                  Change filters
                </Link>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border-subtle">
              <Link
                href="/onboarding"
                className="font-body text-[14px] text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
              >
                <ArrowBackIcon className="w-4 h-4" />
                <span>Edit profile</span>
              </Link>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleUseDemo}
                  className="px-4 py-2 rounded-full border border-border bg-surface hover:bg-surface-container font-body text-[13px] font-medium text-text-primary transition-colors cursor-pointer"
                >
                  View sample matches
                </button>
                <button
                  type="button"
                  onClick={() => runMatching()}
                  disabled={isRunning}
                  className="px-6 py-2 rounded-full bg-neutral text-surface hover:opacity-90 disabled:opacity-50 font-body text-[13px] font-medium transition-opacity cursor-pointer"
                >
                  Try again
                </button>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
