"use client";

import React, { Suspense, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  AlertIcon,
  ArrowBackIcon,
  ArrowForwardIcon,
  CheckCircleIcon,
  ProofrMark,
} from "@/components/Icons";
import { useProofr } from "@/context/ProofrContext";
import { ApiClientError, signupUser } from "@/lib/api";

function getSafeNextPath(raw: string | null): string {
  if (!raw || !raw.startsWith("/") || raw.startsWith("//")) {
    return "/dashboard";
  }
  return raw;
}

function SignupFormContent() {
  const searchParams = useSearchParams();
  const nextPath = getSafeNextPath(searchParams.get("next"));
  const loginHref =
    nextPath !== "/dashboard"
      ? `/login?next=${encodeURIComponent(nextPath)}`
      : "/login";

  const {
    manualProfile,
    questionMeta,
    matchResult,
    isDemoMode,
  } = useProofr();

  const [fullName, setFullName] = useState(manualProfile.fullName ?? "");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [currentRole, setCurrentRole] = useState(questionMeta.currentRole ?? "");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const hasCarryoverMatches = Boolean(matchResult && !isDemoMode);
  const hasManualFacts =
    manualProfile.education.length > 0 ||
    manualProfile.companies.length > 0 ||
    manualProfile.skills.length > 0 ||
    manualProfile.interests.length > 0;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName) {
      setError("Enter your full name.");
      return;
    }
    if (!trimmedEmail || !trimmedEmail.includes("@")) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }

    const sessionFacts = hasCarryoverMatches
      ? matchResult?.factsUsed
      : hasManualFacts
      ? {
          education: manualProfile.education,
          companies: manualProfile.companies,
          skills: manualProfile.skills,
          interests: manualProfile.interests,
        }
      : undefined;

    setSubmitting(true);
    try {
      await signupUser({
        fullName: trimmedName,
        email: trimmedEmail,
        password,
        currentRole: currentRole.trim() || questionMeta.currentRole || undefined,
        latestProfileId: hasCarryoverMatches ? matchResult?.profileId : undefined,
        facts: sessionFacts,
        lastMatchResult: hasCarryoverMatches ? matchResult : undefined,
      });
      window.location.assign(nextPath);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("Could not create your account right now. Please try again.");
      }
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-dim text-text-primary">
      <header className="w-full px-4 sm:px-8 py-4 border-b border-border bg-surface">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 group">
            <div className="w-8 h-8 rounded-full bg-neutral text-surface flex items-center justify-center transition-transform group-hover:scale-105">
              <ProofrMark className="w-4 h-4" />
            </div>
            <span className="font-headline text-[18px] font-bold tracking-tight">
              Proofr
            </span>
          </Link>

          <Link
            href="/"
            className="font-body text-[13px] font-medium text-text-secondary hover:text-text-primary inline-flex items-center gap-1.5 transition-colors"
          >
            <ArrowBackIcon className="w-3.5 h-3.5" />
            <span>Home</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-10">
        <div className="w-full max-w-md bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-6">
          <div className="flex flex-col gap-1.5">
            <h1 className="font-headline text-[24px] sm:text-[26px] font-bold text-text-primary tracking-tight">
              Create your Proofr account
            </h1>
            <p className="font-body text-[14px] text-text-secondary">
              Save your CV profile, keep matched founders, and track every outreach email.
            </p>
          </div>

          {(hasCarryoverMatches || hasManualFacts) && (
            <div className="px-3.5 py-2.5 rounded-xl bg-success/5 border border-success/25 flex items-start gap-2 text-[12.5px] text-text-primary">
              <CheckCircleIcon className="w-4 h-4 text-success shrink-0 mt-0.5" />
              <span>
                {hasCarryoverMatches
                  ? `Your ${matchResult?.founders.length ?? 0} current founder matches and extracted facts will be saved to your account.`
                  : "Your current profile details will be saved to your new account."}
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-name"
                className="font-body text-[13px] font-medium text-text-primary"
              >
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Harsh Singh"
                className="w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 font-body text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-email"
                className="font-body text-[13px] font-medium text-text-primary"
              >
                Email
              </label>
              <input
                id="signup-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 font-body text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-role"
                className="font-body text-[13px] font-medium text-text-primary"
              >
                Current role <span className="text-text-muted font-normal">(optional)</span>
              </label>
              <input
                id="signup-role"
                type="text"
                value={currentRole}
                onChange={(e) => setCurrentRole(e.target.value)}
                placeholder="Software Engineer, Product Designer, Student..."
                className="w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 font-body text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="signup-password"
                className="font-body text-[13px] font-medium text-text-primary"
              >
                Password
              </label>
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={8}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 font-body text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-start gap-2 px-3.5 py-2.5 rounded-lg border border-error/30 bg-error/5 text-error font-body text-[13px]"
              >
                <AlertIcon className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="mt-1 w-full px-6 py-2.5 rounded-full bg-neutral text-surface hover:opacity-90 disabled:opacity-50 font-body text-[14px] font-medium inline-flex items-center justify-center gap-2 transition-opacity cursor-pointer"
            >
              <span>{submitting ? "Creating account..." : "Create account"}</span>
              {!submitting && <ArrowForwardIcon className="w-4 h-4" />}
            </button>
          </form>

          <div className="pt-4 border-t border-border-subtle flex items-center justify-between gap-2 text-[13px] text-text-secondary">
            <span>Already have an account?</span>
            <Link
              href={loginHref}
              className="font-medium text-text-primary hover:text-secondary underline underline-offset-4 transition-colors"
            >
              Sign in
            </Link>
          </div>
        </div>
      </main>
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-surface-dim text-text-secondary font-body text-[14px]">
          Loading sign up...
        </div>
      }
    >
      <SignupFormContent />
    </Suspense>
  );
}
