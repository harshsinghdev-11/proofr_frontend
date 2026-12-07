"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import { EditProfileModal } from "@/components/EditProfileModal";
import { EmailComposerModal } from "@/components/EmailComposerModal";
import {
  AlertIcon,
  ArrowForwardIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  MailIcon,
  SearchIcon,
  SlidersIcon,
} from "@/components/Icons";
import { useProofr } from "@/context/ProofrContext";
import { DEMO_MATCH_RESPONSE } from "@/lib/demoData";
import {
  cleanEvidenceText,
  formatUserWarnings,
  getInitials,
  getMatchSignal,
} from "@/lib/formatters";
import type { FounderMatchDto } from "@/lib/types";

export default function DashboardPage() {
  const {
    hydrated,
    matchResult,
    setMatchResult,
    isDemoMode,
    manualProfile,
    questionMeta,
    tracks,
  } = useProofr();

  const emailedFounderIds = useMemo(
    () => new Set(tracks.map((t) => t.founderId)),
    [tracks]
  );

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSector, setSelectedSector] = useState<string>("all");
  const [showProfileDetails, setShowProfileDetails] = useState(false);
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [emailFounder, setEmailFounder] = useState<FounderMatchDto | null>(null);

  // Compact cursor-following relevance card on desktop
  const [hoveredFounder, setHoveredFounder] = useState<FounderMatchDto | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  const founders = useMemo(() => matchResult?.founders ?? [], [matchResult]);

  const userWarnings = useMemo(
    () => (matchResult ? formatUserWarnings(matchResult.warnings) : []),
    [matchResult]
  );

  const sectors = useMemo(() => {
    const unique = new Set<string>();
    for (const f of founders) {
      if (f.sector) unique.add(f.sector);
    }
    return Array.from(unique);
  }, [founders]);

  const filteredFounders = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return founders.filter((f) => {
      if (selectedSector !== "all" && f.sector !== selectedSector) return false;
      if (!q) return true;
      return (
        f.fullName.toLowerCase().includes(q) ||
        (f.role ?? "").toLowerCase().includes(q) ||
        f.companyName.toLowerCase().includes(q) ||
        f.domain.toLowerCase().includes(q) ||
        f.sector.toLowerCase().includes(q) ||
        f.evidence.some((e) => e.toLowerCase().includes(q))
      );
    });
  }, [founders, searchQuery, selectedSector]);

  const handleMouseMove = (
    e: React.MouseEvent<HTMLAnchorElement>,
    founder: FounderMatchDto
  ) => {
    const tooltipWidth = 290;
    const tooltipHeight = 165;
    const offset = 16;
    const vw = typeof window !== "undefined" ? window.innerWidth : 1200;
    const vh = typeof window !== "undefined" ? window.innerHeight : 800;

    let x = e.clientX + offset;
    if (x + tooltipWidth > vw - 16) {
      x = Math.max(16, e.clientX - tooltipWidth - offset);
    }

    let y = e.clientY + offset;
    if (y + tooltipHeight > vh - 16) {
      y = Math.max(16, e.clientY - tooltipHeight - offset);
    }

    setHoveredFounder(founder);
    setCursorPos({ x, y });
  };

  if (!hydrated) {
    return (
      <AppShell>
        <div className="flex-1 flex items-center justify-center text-text-secondary font-body text-[14px] py-20">
          Loading matches...
        </div>
      </AppShell>
    );
  }

  if (!matchResult) {
    return (
      <AppShell>
        <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
          <div className="max-w-md w-full bg-surface border border-border rounded-2xl p-8 text-center flex flex-col items-center gap-4 shadow-sm">
            <h1 className="font-headline text-[22px] font-bold text-text-primary">
              No matches yet
            </h1>
            <p className="font-body text-[14px] text-text-secondary leading-relaxed">
              Upload your resume or enter your background to see founders who share your skills
              and experience.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <Link
                href="/onboarding"
                className="px-6 py-2.5 rounded-full bg-neutral text-surface font-body text-[14px] font-medium hover:opacity-90 transition-opacity"
              >
                Get started
              </Link>
              <button
                type="button"
                onClick={() => setMatchResult(DEMO_MATCH_RESPONSE, true)}
                className="px-5 py-2.5 rounded-full border border-border bg-surface hover:bg-surface-container font-body text-[14px] font-medium text-text-primary transition-colors cursor-pointer"
              >
                View sample matches
              </button>
            </div>
          </div>
        </main>
      </AppShell>
    );
  }

  const factSummaryParts: string[] = [];
  if (matchResult.factsUsed.skills.length > 0) {
    factSummaryParts.push(
      `${matchResult.factsUsed.skills.length} ${
        matchResult.factsUsed.skills.length === 1 ? "skill" : "skills"
      }`
    );
  }
  if (matchResult.factsUsed.companies.length > 0) {
    factSummaryParts.push(
      `${matchResult.factsUsed.companies.length} ${
        matchResult.factsUsed.companies.length === 1 ? "company" : "companies"
      }`
    );
  }
  if (matchResult.factsUsed.education.length > 0) {
    factSummaryParts.push(
      `${matchResult.factsUsed.education.length} ${
        matchResult.factsUsed.education.length === 1 ? "school" : "schools"
      }`
    );
  }
  if (matchResult.factsUsed.interests.length > 0) {
    factSummaryParts.push(
      `${matchResult.factsUsed.interests.length} ${
        matchResult.factsUsed.interests.length === 1 ? "interest" : "interests"
      }`
    );
  }

  const extraFactBuckets = [
    { label: "Roles", items: matchResult.factsUsed.roles ?? [] },
    { label: "Projects", items: matchResult.factsUsed.projects ?? [] },
    { label: "Certifications", items: matchResult.factsUsed.certifications ?? [] },
    { label: "Achievements", items: matchResult.factsUsed.achievements ?? [] },
    { label: "Publications", items: matchResult.factsUsed.publications ?? [] },
    { label: "Languages", items: matchResult.factsUsed.languages ?? [] },
    { label: "Volunteering", items: matchResult.factsUsed.volunteering ?? [] },
    { label: "Links", items: matchResult.factsUsed.links ?? [] },
    ...Object.entries(matchResult.factsUsed.otherSections ?? {}).map(([label, items]) => ({
      label,
      items,
    })),
  ].filter((bucket) => bucket.items.length > 0);

  const factBuckets = [
    { label: "Skills", items: matchResult.factsUsed.skills },
    { label: "Companies", items: matchResult.factsUsed.companies },
    { label: "Education", items: matchResult.factsUsed.education },
    { label: "Interests", items: matchResult.factsUsed.interests },
    ...extraFactBuckets,
  ];

  return (
    <AppShell>
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-7 sm:py-9 flex flex-col gap-5">
        {/* Title + Action Row + Compact Summary Bar (keeps matches above the fold) */}
        <div className="flex flex-col gap-3">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
            <div>
              <div className="flex items-center gap-2.5 flex-wrap">
                <h1 className="font-headline text-[26px] sm:text-[32px] font-bold text-text-primary tracking-tight leading-tight">
                  Matched founders
                </h1>
                {isDemoMode && (
                  <span className="px-2.5 py-0.5 rounded-md bg-surface-container border border-border text-text-secondary font-body text-[12px] font-medium">
                    Sample data
                  </span>
                )}
              </div>
              <p className="font-body text-[14px] text-text-secondary mt-1">
                Showing {matchResult.meta.returned} of {matchResult.meta.totalCandidates} founders
                {matchResult.meta.filteredOutByPreferences > 0
                  ? ` (${matchResult.meta.filteredOutByPreferences} filtered out)`
                  : ""}
                . Hover to preview why they match, or click to write an email.
              </p>
            </div>

            <div className="flex items-center gap-2.5 shrink-0">
              <button
                type="button"
                onClick={() => setEditModalOpen(true)}
                className="px-3.5 py-2 rounded-lg border border-border bg-surface hover:border-neutral font-body text-[13px] font-medium text-text-primary flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <SlidersIcon className="w-3.5 h-3.5" />
                <span>Edit profile</span>
              </button>
              <Link
                href="/onboarding"
                className="px-4 py-2 rounded-full bg-neutral text-surface hover:opacity-90 font-body text-[13px] font-medium transition-opacity"
              >
                New search
              </Link>
            </div>
          </div>

          {/* Sleek 1-line Collapsible Profile Strip */}
          <div className="bg-surface border border-border rounded-xl px-4 py-3 flex flex-col gap-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[13px] text-text-secondary min-w-0">
                <span className="font-medium text-text-primary truncate max-w-[200px]">
                  {isDemoMode
                    ? "Sample profile"
                    : matchResult.fileName || manualProfile.fullName || "Your profile"}
                </span>
                <span className="text-text-muted">·</span>
                <span>
                  {factSummaryParts.length > 0
                    ? factSummaryParts.join(" · ")
                    : "No profile details detected"}
                </span>
              </div>

              <button
                type="button"
                onClick={() => setShowProfileDetails((prev) => !prev)}
                className="inline-flex items-center gap-1 font-body text-[12px] font-medium text-secondary hover:underline underline-offset-4 cursor-pointer"
              >
                <span>{showProfileDetails ? "Hide details" : "View extracted details"}</span>
                <ChevronDownIcon
                  className={`w-3.5 h-3.5 transition-transform ${
                    showProfileDetails ? "rotate-180" : ""
                  }`}
                />
              </button>
            </div>

            {showProfileDetails && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 pt-3 border-t border-border-subtle">
                {factBuckets.map((bucket) => (
                  <div key={bucket.label} className="flex flex-col gap-1.5">
                    <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-text-muted">
                      {bucket.label}
                    </span>
                    {bucket.items.length > 0 ? (
                      <div className="flex flex-wrap gap-1.5">
                        {bucket.items.map((item, idx) => (
                          <span
                            key={`${item}-${idx}`}
                            className="px-2 py-0.5 rounded-md bg-surface-container font-body text-[12px] text-text-primary"
                          >
                            {item}
                          </span>
                        ))}
                      </div>
                    ) : (
                      <span className="font-body text-[12px] text-text-muted">None</span>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* User-actionable Warnings Only */}
        {userWarnings.length > 0 && (
          <div className="px-4 py-3 rounded-xl border border-secondary/25 bg-secondary/5 flex items-start gap-2.5 text-[13px] text-text-primary">
            <AlertIcon className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
            <div className="flex flex-col gap-0.5">
              {userWarnings.map((w, idx) => (
                <span key={idx}>{w}</span>
              ))}
            </div>
          </div>
        )}

        {/* Search & Sector Filter */}
        {founders.length > 0 && (
          <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 pt-1">
            <div className="relative flex-1 md:max-w-sm">
              <SearchIcon className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by name, company, or skill..."
                aria-label="Filter matched founders"
                className="w-full bg-surface border border-border rounded-lg pl-9 pr-3.5 py-2 font-body text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedSector("all")}
                className={`px-3 py-1.5 rounded-full font-body text-[12px] font-medium transition-colors cursor-pointer ${
                  selectedSector === "all"
                    ? "bg-neutral text-surface"
                    : "bg-surface border border-border text-text-secondary hover:text-text-primary"
                }`}
              >
                All ({founders.length})
              </button>
              {sectors.map((sector) => (
                <button
                  key={sector}
                  type="button"
                  onClick={() => setSelectedSector(sector)}
                  className={`px-3 py-1.5 rounded-full font-body text-[12px] font-medium capitalize transition-colors cursor-pointer ${
                    selectedSector === sector
                      ? "bg-neutral text-surface"
                      : "bg-surface border border-border text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {sector}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Ranked Founders List */}
        {founders.length === 0 ? (
          <div className="bg-surface border border-border rounded-2xl p-10 text-center flex flex-col items-center gap-3">
            <p className="font-headline text-[18px] font-semibold text-text-primary">
              No matching founders found
            </p>
            <p className="font-body text-[14px] text-text-secondary max-w-md">
              Try widening your sector or company filters, or add more skills and past companies to
              your profile.
            </p>
            <div className="flex flex-wrap justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => setEditModalOpen(true)}
                className="px-5 py-2 rounded-full bg-neutral text-surface font-body text-[13px] font-medium cursor-pointer"
              >
                Edit profile
              </button>
              <Link
                href="/questions"
                className="px-5 py-2 rounded-full border border-border bg-surface text-text-primary font-body text-[13px] font-medium hover:bg-surface-container"
              >
                Change filters
              </Link>
            </div>
          </div>
        ) : filteredFounders.length === 0 ? (
          <div className="bg-surface border border-border rounded-2xl p-10 text-center flex flex-col items-center gap-3">
            <p className="font-headline text-[18px] font-semibold text-text-primary">
              No founders match your filter
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedSector("all");
              }}
              className="px-5 py-2 rounded-full bg-neutral text-surface font-body text-[13px] font-medium cursor-pointer"
            >
              Clear filters
            </button>
          </div>
        ) : (
          <div className="bg-surface border border-border rounded-2xl divide-y divide-border overflow-hidden shadow-sm">
            {filteredFounders.map((founder) => {
              const signal = getMatchSignal(founder);
              const evidenceLine =
                founder.evidence.slice(0, 2).map(cleanEvidenceText).join(" · ") ||
                `Shared focus in ${founder.sector}`;

              return (
                <Link
                  key={founder.founderId}
                  href={`/profiles/${encodeURIComponent(founder.founderId)}`}
                  onMouseEnter={(e) => handleMouseMove(e, founder)}
                  onMouseMove={(e) => handleMouseMove(e, founder)}
                  onMouseLeave={() => setHoveredFounder(null)}
                  className="group block p-5 sm:px-6 sm:py-5 hover:bg-surface-dim/80 transition-colors focus:outline-none focus-visible:bg-surface-dim"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    {/* Left: Rank + Avatar + Identity + Evidence */}
                    <div className="flex items-start gap-3.5 min-w-0 flex-1">
                      <span className="font-mono text-[12px] text-text-muted tabular-nums pt-2.5 w-6 shrink-0">
                        {String(founder.rank).padStart(2, "0")}
                      </span>

                      <div className="w-10 h-10 rounded-full bg-neutral text-surface flex items-center justify-center font-headline text-[13px] font-semibold shrink-0 mt-0.5">
                        {getInitials(founder.fullName)}
                      </div>

                      <div className="min-w-0 flex-1 flex flex-col gap-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="font-headline text-[17px] font-semibold text-text-primary group-hover:text-secondary transition-colors">
                            {founder.fullName}
                          </h2>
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
                          {emailedFounderIds.has(founder.founderId) && (
                            <span className="px-2 py-0.5 rounded-md bg-surface-container border border-border font-body text-[11px] font-medium text-text-secondary inline-flex items-center gap-1">
                              <CheckCircleIcon className="w-3 h-3 text-success" />
                              <span>Emailed</span>
                            </span>
                          )}
                        </div>

                        <p className="font-body text-[13px] text-text-secondary truncate">
                          {founder.role ? `${founder.role} at ` : ""}
                          <span className="font-medium text-text-primary">
                            {founder.companyName}
                          </span>
                          {founder.sector ? ` · ${founder.sector}` : ""}
                          {founder.domain ? ` · ${founder.domain}` : ""}
                        </p>

                        <p className="font-body text-[13px] text-text-muted truncate">
                          {evidenceLine}
                        </p>
                      </div>
                    </div>

                    {/* Right: Calibrated Signal Bar + Email Action */}
                    <div className="flex items-center justify-between sm:justify-end gap-4 pl-9 sm:pl-0 shrink-0">
                      <div className="hidden sm:flex flex-col items-end gap-1 w-24">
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

                      <button
                        type="button"
                        onClick={(e) => {
                          e.preventDefault();
                          e.stopPropagation();
                          setEmailFounder(founder);
                        }}
                        className="px-3.5 py-1.5 rounded-lg border border-border bg-surface hover:border-neutral hover:bg-surface-container font-body text-[13px] font-medium text-text-primary inline-flex items-center gap-1.5 transition-colors cursor-pointer"
                      >
                        <MailIcon className="w-3.5 h-3.5 text-secondary" />
                        <span>Email</span>
                      </button>

                      <ArrowForwardIcon className="w-4 h-4 text-text-muted group-hover:text-text-primary group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* Compact Cursor-following Relevance Box */}
      {hoveredFounder && (
        <div
          role="tooltip"
          style={{
            left: `${cursorPos.x}px`,
            top: `${cursorPos.y}px`,
          }}
          className="fixed z-50 w-[290px] pointer-events-none hidden md:flex flex-col gap-2 bg-neutral text-surface rounded-xl p-3.5 shadow-xl"
        >
          <div className="flex items-center justify-between gap-2">
            <span className="font-body text-[12px] font-semibold text-surface">
              Why {hoveredFounder.fullName} matches
            </span>
            <span className="font-body text-[11px] text-surface/70">
              {getMatchSignal(hoveredFounder).label}
            </span>
          </div>

          <ul className="flex flex-col gap-1 border-t border-surface/15 pt-2">
            {hoveredFounder.evidence.length > 0 ? (
              hoveredFounder.evidence.slice(0, 3).map((item, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 font-body text-[12px] text-surface/90 leading-snug"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-success mt-1.5 shrink-0" />
                  <span>{cleanEvidenceText(item)}</span>
                </li>
              ))
            ) : (
              <li className="font-body text-[12px] text-surface/85">
                Similar background in {hoveredFounder.sector}.
              </li>
            )}
          </ul>
        </div>
      )}

      {editModalOpen && (
        <EditProfileModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          profileId={matchResult.profileId}
          initialFacts={matchResult.factsUsed}
          initialPreferences={matchResult.appliedPreferences}
          fullName={manualProfile.fullName}
          onUpdated={(updated) => setMatchResult(updated, false)}
        />
      )}

      {emailFounder && (
        <EmailComposerModal
          key={emailFounder.founderId}
          open={Boolean(emailFounder)}
          onClose={() => setEmailFounder(null)}
          profileId={matchResult.profileId}
          founder={emailFounder}
          factsUsed={matchResult.factsUsed}
          senderName={manualProfile.fullName}
          senderRole={questionMeta.currentRole}
          isDemoMode={isDemoMode}
        />
      )}
    </AppShell>
  );
}
