"use client";

import React, { Suspense, useMemo, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { EmailComposerModal } from "@/components/EmailComposerModal";
import {
  ArrowBackIcon,
  ArrowForwardIcon,
  BriefcaseIcon,
  BuildingIcon,
  CheckCircleIcon,
  ExternalLinkIcon,
  GraduationCapIcon,
  MailIcon,
  ProofrMark,
  SparklesIcon,
  TargetIcon,
} from "@/components/Icons";
import { useProofr } from "@/context/ProofrContext";

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

function cleanEvidence(text: string): string {
  return text.replace(/\s*\(founder:\s*[^)]+\)\s*$/i, "").trim();
}

function formatPct(score: number): number {
  return Math.max(0, Math.min(100, Math.round(score * 100)));
}

function FounderDetailContent() {
  const params = useParams<{ founderId: string }>();
  const founderId = decodeURIComponent(params.founderId ?? "");

  const { hydrated, matchResult, manualProfile, questionMeta } = useProofr();
  const [emailModalOpen, setEmailModalOpen] = useState(false);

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
      <div className="min-h-screen flex items-center justify-center bg-surface-dim text-text-secondary font-body text-body-sm">
        Loading founder profile...
      </div>
    );
  }

  if (!matchResult || !founder) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-dim text-text-primary">
        <header className="w-full px-4 sm:px-6 py-4 border-b border-border bg-surface">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <Link href="/dashboard" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-neutral text-surface flex items-center justify-center">
                <ProofrMark className="w-5 h-5" />
              </div>
              <span className="font-headline text-title-lg">Proofr</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
          <div className="max-w-md w-full bg-surface border border-border rounded-xl p-8 text-center flex flex-col items-center gap-4 shadow-sm">
            <h1 className="font-headline text-headline-sm text-text-primary">
              Founder profile unavailable
            </h1>
            <p className="font-body text-body-sm text-text-secondary">
              Return to your dashboard or run a new match to view founder details.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <Link
                href="/dashboard"
                className="px-5 py-2.5 rounded-full bg-neutral text-surface font-body text-body-sm font-medium"
              >
                Back to Dashboard
              </Link>
              <Link
                href="/onboarding"
                className="px-5 py-2.5 rounded-full border border-border bg-surface font-body text-body-sm font-medium text-text-primary"
              >
                New Search
              </Link>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const finalPct = formatPct(founder.scores.final);
  const factPct = formatPct(founder.scores.fact);
  const embedPct = formatPct(founder.scores.embed);
  const overlapEntries = Object.entries(founder.overlapCounts);

  const inferredHighlightSkills = founder.evidence
    .filter((e) => e.toLowerCase().includes("skill"))
    .map(cleanEvidence);
  const inferredHighlightBackground = founder.evidence
    .filter((e) => !e.toLowerCase().includes("skill"))
    .map(cleanEvidence);

  // SVG circular gauge geometry
  const radius = 28;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference - (finalPct / 100) * circumference;

  const overlapIconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    skill: TargetIcon,
    education: GraduationCapIcon,
    company: BriefcaseIcon,
    interest: SparklesIcon,
  };

  return (
    <div className="min-h-screen flex flex-col bg-surface-dim text-text-primary">
      {/* Top Bar */}
      <header className="w-full px-4 sm:px-6 py-4 border-b border-border bg-surface sticky top-0 z-30">
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            <Link
              href="/dashboard"
              className="font-body text-body-sm font-medium text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors shrink-0"
            >
              <ArrowBackIcon className="w-4 h-4" />
              <span>All matches</span>
            </Link>
            <span className="text-border hidden sm:inline">|</span>
            <Link href="/dashboard" className="hidden sm:flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-neutral text-surface flex items-center justify-center">
                <ProofrMark className="w-4 h-4" />
              </div>
              <span className="font-headline text-body-md font-semibold">Proofr</span>
            </Link>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {prevFounder && (
              <Link
                href={`/profiles/${encodeURIComponent(prevFounder.founderId)}`}
                className="px-3 py-1.5 rounded-full border border-border bg-surface hover:bg-surface-container font-body text-label-sm text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1"
              >
                <ArrowBackIcon className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Prev</span>
              </Link>
            )}
            <span className="font-mono text-label-sm text-text-muted tabular-nums px-2">
              #{founder.rank} of {founders.length}
            </span>
            {nextFounder && (
              <Link
                href={`/profiles/${encodeURIComponent(nextFounder.founderId)}`}
                className="px-3 py-1.5 rounded-full border border-border bg-surface hover:bg-surface-container font-body text-label-sm text-text-secondary hover:text-text-primary transition-colors flex items-center gap-1"
              >
                <span className="hidden sm:inline">Next</span>
                <ArrowForwardIcon className="w-3.5 h-3.5" />
              </Link>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left 8 Columns: Person View, Relevance, Experience & Background */}
          <div className="lg:col-span-8 flex flex-col gap-6">
            {/* 1. Person Overview Card */}
            <section className="bg-surface border border-border rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-5">
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="w-16 h-16 rounded-full bg-neutral text-surface flex items-center justify-center font-headline text-headline-sm font-bold shrink-0">
                    {getInitials(founder.fullName)}
                  </div>
                  <div className="flex flex-col gap-1.5 min-w-0">
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <h1 className="font-headline text-headline-md sm:text-headline-lg text-text-primary tracking-tight">
                        {founder.fullName}
                      </h1>
                      <span className="px-3 py-0.5 rounded-full bg-surface-container border border-border font-body text-label-sm text-text-secondary capitalize">
                        {founder.sector}
                      </span>
                    </div>
                    <p className="font-body text-body-sm sm:text-body-md text-text-secondary flex items-center gap-1.5 flex-wrap">
                      <BuildingIcon className="w-4 h-4 text-text-muted shrink-0" />
                      <span>Founder / Executive at</span>
                      <strong className="font-semibold text-text-primary">
                        {founder.companyName}
                      </strong>
                    </p>
                    {founder.domain && (
                      <a
                        href={`https://${founder.domain}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 font-body text-body-sm text-text-secondary hover:text-text-primary underline underline-offset-4 w-fit mt-0.5"
                      >
                        <span>{founder.domain}</span>
                        <ExternalLinkIcon className="w-3.5 h-3.5" />
                      </a>
                    )}
                  </div>
                </div>

                <span className="px-3 py-1 rounded-full bg-surface-dim border border-border font-mono text-label-sm text-text-secondary shrink-0 w-fit">
                  Rank #{founder.rank}
                </span>
              </div>
            </section>

            {/* 2. Why They Are Relevant to User */}
            <section className="bg-surface border border-border rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-full bg-secondary/10 text-secondary flex items-center justify-center">
                    <SparklesIcon className="w-4 h-4" />
                  </div>
                  <h2 className="font-headline text-headline-sm text-text-primary">
                    Why they are relevant to you
                  </h2>
                </div>
                <span className="font-mono text-label-sm text-text-secondary tabular-nums">
                  {finalPct}% overall relevance
                </span>
              </div>

              {founder.evidence.length > 0 ? (
                <ul className="flex flex-col gap-3">
                  {founder.evidence.map((item, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-3 p-3.5 rounded-lg bg-surface-dim border border-border"
                    >
                      <CheckCircleIcon className="w-5 h-5 text-success shrink-0 mt-0.5" />
                      <div className="flex flex-col gap-0.5">
                        <span className="font-body text-body-sm font-medium text-text-primary">
                          {cleanEvidence(item)}
                        </span>
                        <span className="font-body text-label-sm text-text-muted">
                          Verified overlap with your submitted background
                        </span>
                      </div>
                    </li>
                  ))}
                </ul>
              ) : (
                <div className="p-4 rounded-lg bg-surface-dim border border-border font-body text-body-sm text-text-secondary">
                  Matched primarily through semantic profile embedding similarity ({embedPct}%) in
                  the <span className="capitalize font-medium text-text-primary">{founder.sector}</span>{" "}
                  domain.
                </div>
              )}

              {/* Overlap Buckets */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1">
                {overlapEntries.map(([bucket, count]) => {
                  const Icon = overlapIconMap[bucket] ?? SparklesIcon;
                  return (
                    <div
                      key={bucket}
                      className="p-3.5 rounded-lg border border-border bg-surface flex flex-col gap-1"
                    >
                      <div className="flex items-center gap-1.5 text-text-muted">
                        <Icon className="w-3.5 h-3.5 text-secondary shrink-0" />
                        <span className="font-body text-label-sm capitalize">{bucket}</span>
                      </div>
                      <span className="font-headline text-title-lg text-text-primary tabular-nums">
                        {count}
                      </span>
                    </div>
                  );
                })}
              </div>
            </section>

            {/* 3. Experience & Background */}
            <section className="bg-surface border border-border rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-5">
              <div className="border-b border-border pb-4 flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-surface-container text-text-primary flex items-center justify-center">
                  <BriefcaseIcon className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-headline text-headline-sm text-text-primary">
                    Experience &amp; Background
                  </h2>
                  <p className="font-body text-body-sm text-text-secondary">
                    Company footprint, domain focus, and verified background signals.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-lg bg-surface-dim border border-border flex flex-col gap-1">
                  <span className="font-body text-label-sm text-text-muted">Current Venture</span>
                  <span className="font-headline text-title-lg text-text-primary">
                    {founder.companyName}
                  </span>
                  <span className="font-body text-body-sm text-text-secondary capitalize">
                    Sector: {founder.sector}
                  </span>
                </div>

                <div className="p-4 rounded-lg bg-surface-dim border border-border flex flex-col gap-1">
                  <span className="font-body text-label-sm text-text-muted">Web Presence</span>
                  <span className="font-headline text-title-lg text-text-primary truncate">
                    {founder.domain || "Not listed"}
                  </span>
                  <span className="font-mono text-label-sm text-text-muted">
                    ID: {founder.founderId}
                  </span>
                </div>
              </div>

              {/* Background & Skill Signals */}
              <div className="flex flex-col gap-4 pt-1">
                {inferredHighlightSkills.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <h3 className="font-body text-body-sm font-semibold text-text-primary">
                      Shared Skill Signals
                    </h3>
                    <div className="flex flex-wrap gap-2">
                      {inferredHighlightSkills.map((s, i) => (
                        <span
                          key={i}
                          className="px-3 py-1 rounded-full bg-surface-container border border-border font-body text-label-sm text-text-primary"
                        >
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {inferredHighlightBackground.length > 0 && (
                  <div className="flex flex-col gap-2">
                    <h3 className="font-body text-body-sm font-semibold text-text-primary">
                      Domain &amp; Background Signals
                    </h3>
                    <ul className="flex flex-col gap-2">
                      {inferredHighlightBackground.map((b, i) => (
                        <li
                          key={i}
                          className="font-body text-body-sm text-text-secondary flex items-center gap-2"
                        >
                          <span className="w-1.5 h-1.5 rounded-full bg-neutral shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* User's own matching context */}
              <div className="pt-4 border-t border-border-subtle flex flex-col gap-2">
                <span className="font-body text-label-sm text-text-muted">
                  Your profile facts compared against {founder.fullName}:
                </span>
                <div className="flex flex-wrap gap-1.5">
                  {[
                    ...matchResult.factsUsed.skills,
                    ...matchResult.factsUsed.companies,
                    ...matchResult.factsUsed.education,
                    ...matchResult.factsUsed.interests,
                  ]
                    .slice(0, 8)
                    .map((f, idx) => (
                      <span
                        key={idx}
                        className="px-2.5 py-0.5 rounded-full bg-surface-container font-body text-label-sm text-text-secondary"
                      >
                        {f}
                      </span>
                    ))}
                </div>
              </div>
            </section>
          </div>

          {/* Right 4 Columns: Match Score Telemetry + Personalized Email CTA */}
          <aside className="lg:col-span-4 lg:sticky lg:top-24 flex flex-col gap-6">
            <div className="bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <span className="font-body text-label-sm text-text-muted block">
                    Composite Match Score
                  </span>
                  <span className="font-headline text-display-lg-mobile text-text-primary tabular-nums">
                    {finalPct}%
                  </span>
                </div>

                {/* Crisp SVG Match Gauge */}
                <svg className="w-16 h-16 -rotate-90 shrink-0" viewBox="0 0 68 68" aria-hidden="true">
                  <circle
                    cx="34"
                    cy="34"
                    r={radius}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="6"
                    className="text-surface-container"
                  />
                  <circle
                    cx="34"
                    cy="34"
                    r={radius}
                    fill="none"
                    stroke="url(#proofr-score-grad)"
                    strokeWidth="6"
                    strokeLinecap="round"
                    strokeDasharray={circumference}
                    strokeDashoffset={dashOffset}
                  />
                  <defs>
                    <linearGradient id="proofr-score-grad" x1="0%" y1="0%" x2="100%" y2="0%">
                      <stop offset="0%" stopColor="#ff416c" />
                      <stop offset="100%" stopColor="#ff4b2b" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>

              <div className="flex flex-col gap-4 pt-3 border-t border-border-subtle">
                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between font-body text-label-sm">
                    <span className="text-text-secondary">Fact Overlap</span>
                    <span className="font-mono text-text-primary tabular-nums">{factPct}%</span>
                  </div>
                  <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-neutral rounded-full"
                      style={{ width: `${factPct}%` }}
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex justify-between font-body text-label-sm">
                    <span className="text-text-secondary">Semantic Similarity</span>
                    <span className="font-mono text-text-primary tabular-nums">{embedPct}%</span>
                  </div>
                  <div className="w-full h-2 bg-surface-container rounded-full overflow-hidden">
                    <div
                      className="h-full bg-gradient-to-r from-secondary to-accent rounded-full"
                      style={{ width: `${embedPct}%` }}
                    />
                  </div>
                </div>
              </div>

              <div className="pt-2 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => setEmailModalOpen(true)}
                  className="w-full bg-neutral text-surface hover:opacity-90 rounded-full py-3 px-6 font-body text-body-sm font-medium transition-opacity flex items-center justify-center gap-2 cursor-pointer shadow-sm"
                >
                  <MailIcon className="w-4 h-4" />
                  <span>Send Personalized Email</span>
                </button>
                <p className="font-body text-label-sm text-text-muted text-center">
                  Pre-drafted from your shared evidence with {founder.companyName}.
                </p>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {emailModalOpen && (
        <EmailComposerModal
          key={founder.founderId}
          open={emailModalOpen}
          onClose={() => setEmailModalOpen(false)}
          founder={founder}
          factsUsed={matchResult.factsUsed}
          senderName={manualProfile.fullName}
          senderRole={questionMeta.currentRole}
        />
      )}
    </div>
  );
}

export default function FounderDetailPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-surface-dim text-text-secondary font-body text-body-sm">
          Loading founder profile...
        </div>
      }
    >
      <FounderDetailContent />
    </Suspense>
  );
}
