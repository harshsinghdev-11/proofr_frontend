"use client";

import React, { Suspense, useMemo } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { AppShell } from "@/components/AppShell";
import { EmailDraftPanel } from "@/components/EmailDraftPanel";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  CheckCircleIcon,
  ExternalLinkIcon,
  MailIcon,
} from "@/components/Icons";
import { useProofr } from "@/context/ProofrContext";
import {
  cleanEvidenceText,
  getInitials,
  getMatchSignal,
  isHttpUrl,
} from "@/lib/formatters";

function FounderDetailContent() {
  const params = useParams<{ founderId: string }>();
  const founderId = decodeURIComponent(params.founderId ?? "");

  const { hydrated, matchResult, manualProfile, questionMeta, isDemoMode } = useProofr();

  const founders = useMemo(() => matchResult?.founders ?? [], [matchResult]);
  const founderIndex = useMemo(
    () => founders.findIndex((f) => f.founderId === founderId),
    [founders, founderId]
  );
  const founder = founderIndex >= 0 ? founders[founderIndex] : null;
  const prevFounder = founderIndex > 0 ? founders[founderIndex - 1] : null;
  const nextFounder =
    founderIndex >= 0 && founderIndex < founders.length - 1
      ? founders[founderIndex + 1]
      : null;

  if (!hydrated) {
    return (
      <AppShell>
        <div className="flex-1 flex items-center justify-center text-text-secondary font-body text-[14px] py-20">
          Loading profile...
        </div>
      </AppShell>
    );
  }

  if (!matchResult || !founder) {
    return (
      <AppShell>
        <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
          <div className="max-w-md w-full bg-surface border border-border rounded-2xl p-8 text-center flex flex-col items-center gap-4 shadow-sm">
            <h1 className="font-headline text-[22px] font-bold text-text-primary">
              Profile not found
            </h1>
            <p className="font-body text-[14px] text-text-secondary">
              Go back to your match list or start a new search.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/dashboard"
                className="px-5 py-2.5 rounded-full bg-neutral text-surface font-body text-[14px] font-medium"
              >
                Back to matches
              </Link>
              <Link
                href="/onboarding"
                className="px-5 py-2.5 rounded-full border border-border bg-surface font-body text-[14px] font-medium text-text-primary"
              >
                New search
              </Link>
            </div>
          </div>
        </main>
      </AppShell>
    );
  }

  const signal = getMatchSignal(founder);
  const overlapEntries = Object.entries(founder.overlapCounts);

  const userContextItems = [
    ...matchResult.factsUsed.skills,
    ...matchResult.factsUsed.companies,
    ...matchResult.factsUsed.education,
    ...matchResult.factsUsed.interests,
  ].slice(0, 8);

  return (
    <AppShell>
      {/* Sub-navigation bar for Prev / Next founder */}
      <div className="w-full px-4 sm:px-8 py-3 border-b border-border bg-surface/90 backdrop-blur-md sticky top-14 lg:top-0 z-20">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <Link
              href="/dashboard"
              className="font-body text-[13px] font-medium text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors shrink-0"
            >
              <ArrowBackIcon className="w-4 h-4" />
              <span>All matches</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <a
              href="#email-workspace"
              className="lg:hidden px-3 py-1.5 rounded-full bg-neutral text-surface font-body text-[12px] font-medium inline-flex items-center gap-1.5"
            >
              <MailIcon className="w-3.5 h-3.5" />
              <span>Email</span>
            </a>

            {prevFounder && (
              <Link
                href={`/profiles/${encodeURIComponent(prevFounder.founderId)}`}
                className="px-3 py-1.5 rounded-lg border border-border bg-surface hover:border-neutral font-body text-[12px] text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1"
              >
                <ArrowBackIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Prev</span>
              </Link>
            )}
            <span className="font-mono text-[12px] text-text-muted tabular-nums px-1.5">
              {founder.rank} / {founders.length}
            </span>
            {nextFounder && (
              <Link
                href={`/profiles/${encodeURIComponent(nextFounder.founderId)}`}
                className="px-3 py-1.5 rounded-lg border border-border bg-surface hover:border-neutral font-body text-[12px] text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1"
              >
                <span className="hidden sm:inline">Next</span>
                <ArrowForwardIcon className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </div>

      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-8 py-7 sm:py-9">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Left 5 Columns: Person Overview, Experience/Background, Relevance */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            {/* Person & Venture Card */}
            <section className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-5">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-full bg-neutral text-surface flex items-center justify-center font-headline text-[18px] font-bold shrink-0">
                  {getInitials(founder.fullName)}
                </div>

                <div className="min-w-0 flex flex-col gap-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <h1 className="font-headline text-[24px] font-bold text-text-primary tracking-tight leading-tight">
                      {founder.fullName}
                    </h1>
                    <span
                      className={`px-2 py-0.5 rounded-md font-body text-[11px] font-medium ${
                        signal.tone === "strong"
                          ? "bg-success/10 text-success"
                          : signal.tone === "good"
                          ? "bg-secondary/10 text-secondary"
                          : "bg-surface-container text-text-secondary"
                      }`}
                    >
                      {signal.label}
                    </span>
                  </div>

                  <p className="font-body text-[14px] text-text-secondary">
                    {founder.role || "Founder"} at{" "}
                    <span className="font-semibold text-text-primary">
                      {founder.companyName}
                    </span>
                    {founder.sector ? ` · ${founder.sector}` : ""}
                  </p>

                  <div className="flex items-center gap-3 flex-wrap pt-1">
                    {founder.domain && (
                      <a
                        href={`https://${founder.domain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-body text-[13px] text-secondary hover:underline underline-offset-4"
                      >
                        <span>{founder.domain}</span>
                        <ExternalLinkIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                    {isHttpUrl(founder.sourceUrl) && (
                      <a
                        href={founder.sourceUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-body text-[13px] text-text-secondary hover:text-text-primary underline underline-offset-4"
                      >
                        <span>Source</span>
                        <ExternalLinkIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>
              </div>

              {/* Match Strength Bar */}
              <div className="pt-4 border-t border-border-subtle flex flex-col gap-2">
                <div className="flex items-center justify-between text-[12px]">
                  <span className="font-body text-text-secondary">Match strength</span>
                  <span className="font-body font-medium text-text-primary">{signal.label}</span>
                </div>
                <div className="w-full h-1.5 bg-surface-container rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${
                      signal.tone === "strong"
                        ? "bg-success"
                        : signal.tone === "good"
                        ? "bg-secondary"
                        : "bg-text-muted"
                    }`}
                    style={{ width: `${signal.barPercent}%` }}
                  />
                </div>
              </div>
            </section>

            {/* Why They Are Relevant */}
            <section className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <h2 className="font-headline text-[17px] font-semibold text-text-primary">
                Why they match your background
              </h2>

              {founder.evidence.length > 0 ? (
                <ul className="flex flex-col gap-2.5">
                  {founder.evidence.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 font-body text-[14px] text-text-primary"
                    >
                      <CheckCircleIcon className="w-4 h-4 text-success shrink-0 mt-1" />
                      <span>{cleanEvidenceText(item)}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="font-body text-[14px] text-text-secondary">
                  Strong semantic similarity with your experience in{" "}
                  <span className="font-medium text-text-primary">{founder.sector}</span>.
                </p>
              )}

              {/* Compact Overlap Counts */}
              <div className="grid grid-cols-4 gap-2 pt-3 border-t border-border-subtle">
                {overlapEntries.map(([bucket, count]) => (
                  <div key={bucket} className="flex flex-col">
                    <span className="font-body text-[11px] text-text-muted capitalize">
                      {bucket}
                    </span>
                    <span className="font-headline text-[16px] font-semibold text-text-primary tabular-nums">
                      {count}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            {/* Background & Your Talking Points */}
            <section className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-4">
              <h2 className="font-headline text-[17px] font-semibold text-text-primary">
                Company &amp; talking points
              </h2>

              <dl className="grid grid-cols-2 gap-3 text-[13px]">
                <div>
                  <dt className="text-text-muted text-[12px]">Company</dt>
                  <dd className="font-medium text-text-primary mt-0.5">{founder.companyName}</dd>
                </div>
                <div>
                  <dt className="text-text-muted text-[12px]">Sector</dt>
                  <dd className="font-medium text-text-primary capitalize mt-0.5">
                    {founder.sector || "General"}
                  </dd>
                </div>
              </dl>

              {userContextItems.length > 0 && (
                <div className="pt-3 border-t border-border-subtle flex flex-col gap-2">
                  <span className="font-body text-[12px] text-text-muted">
                    From your profile:
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {userContextItems.map((item, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-md bg-surface-container font-body text-[12px] text-text-secondary"
                      >
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </section>
          </div>

          {/* Right 7 Columns: Docked Personalized Email Workspace */}
          <section
            id="email-workspace"
            className="lg:col-span-7 bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-sm lg:sticky lg:top-20 flex flex-col gap-5"
          >
            <div className="flex items-center justify-between gap-3 border-b border-border pb-4">
              <div>
                <h2 className="font-headline text-[20px] font-bold text-text-primary">
                  Write to {founder.fullName}
                </h2>
                <p className="font-body text-[13px] text-text-secondary">
                  Written using your shared background. Edit anything before opening Gmail or your
                  mail app.
                </p>
              </div>
            </div>

            <EmailDraftPanel
              key={founder.founderId}
              profileId={matchResult.profileId}
              founder={founder}
              factsUsed={matchResult.factsUsed}
              senderName={manualProfile.fullName}
              senderRole={questionMeta.currentRole}
              isDemoMode={isDemoMode}
            />
          </section>
        </div>
      </main>
    </AppShell>
  );
}

export default function FounderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-surface-dim text-text-secondary font-body text-[14px]">
          Loading profile...
        </div>
      }
    >
      <FounderDetailContent />
    </Suspense>
  );
}
