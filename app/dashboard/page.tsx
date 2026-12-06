"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { EditProfileModal } from "@/components/EditProfileModal";
import {
  AlertIcon,
  ArrowForwardIcon,
  BriefcaseIcon,
  BuildingIcon,
  GraduationCapIcon,
  ProofrMark,
  SearchIcon,
  SlidersIcon,
  SparklesIcon,
  TargetIcon,
} from "@/components/Icons";
import { useProofr } from "@/context/ProofrContext";
import { DEMO_MATCH_RESPONSE } from "@/lib/demoData";
import type { FounderMatchDto } from "@/lib/types";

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

export default function DashboardPage() {
  const { hydrated, matchResult, setMatchResult, isDemoMode } = useProofr();

  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSector, setSelectedSector] = useState<string>("all");
  const [editModalOpen, setEditModalOpen] = useState(false);

  // Cursor-following relevance tooltip state
  const [hoveredFounder, setHoveredFounder] = useState<FounderMatchDto | null>(null);
  const [cursorPos, setCursorPos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [focusedFounderId, setFocusedFounderId] = useState<string | null>(null);

  const founders = useMemo(() => matchResult?.founders ?? [], [matchResult]);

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
    const tooltipWidth = 340;
    const tooltipHeight = 250;
    const offset = 18;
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
      <div className="min-h-screen flex items-center justify-center bg-surface-dim text-text-secondary font-body text-body-sm">
        Loading matched profiles...
      </div>
    );
  }

  if (!matchResult) {
    return (
      <div className="min-h-screen flex flex-col bg-surface-dim text-text-primary">
        <header className="w-full px-4 sm:px-6 py-4 border-b border-border bg-surface">
          <div className="max-w-5xl mx-auto flex items-center justify-between">
            <Link href="/onboarding" className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-neutral text-surface flex items-center justify-center">
                <ProofrMark className="w-5 h-5" />
              </div>
              <span className="font-headline text-title-lg">Proofr</span>
            </Link>
          </div>
        </header>

        <main className="flex-1 flex items-center justify-center px-4 sm:px-6 py-12">
          <div className="max-w-md w-full bg-surface border border-border rounded-xl p-8 text-center flex flex-col items-center gap-5 shadow-sm">
            <div className="w-12 h-12 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
              <SparklesIcon className="w-6 h-6 text-secondary" />
            </div>
            <div className="flex flex-col gap-1.5">
              <h1 className="font-headline text-headline-sm text-text-primary">
                No matched profiles yet
              </h1>
              <p className="font-body text-body-sm text-text-secondary">
                Upload your CV or build a profile first to generate ranked founder matches.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 w-full pt-1">
              <Link
                href="/onboarding"
                className="px-6 py-2.5 rounded-full bg-neutral text-surface font-body text-body-sm font-medium hover:opacity-90 transition-opacity"
              >
                Start Onboarding
              </Link>
              <button
                type="button"
                onClick={() => setMatchResult(DEMO_MATCH_RESPONSE, true)}
                className="px-5 py-2.5 rounded-full border border-border bg-surface hover:bg-surface-container font-body text-body-sm font-medium text-text-primary transition-colors cursor-pointer"
              >
                Load Sample Matches
              </button>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const factBuckets = [
    {
      label: "Skills",
      items: matchResult.factsUsed.skills,
      icon: TargetIcon,
    },
    {
      label: "Companies",
      items: matchResult.factsUsed.companies,
      icon: BriefcaseIcon,
    },
    {
      label: "Education",
      items: matchResult.factsUsed.education,
      icon: GraduationCapIcon,
    },
    {
      label: "Interests",
      items: matchResult.factsUsed.interests,
      icon: SparklesIcon,
    },
  ].filter((b) => b.items.length > 0);

  return (
    <div className="min-h-screen flex flex-col bg-surface-dim text-text-primary">
      {/* Top Bar */}
      <header className="w-full px-4 sm:px-6 py-4 border-b border-border bg-surface sticky top-0 z-30">
        <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-full bg-neutral text-surface flex items-center justify-center transition-transform group-hover:scale-105">
                <ProofrMark className="w-5 h-5" />
              </div>
              <span className="font-headline text-title-lg tracking-tight">Proofr</span>
            </Link>

            <span className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-surface-container border border-border font-mono text-label-sm text-text-secondary">
              {isDemoMode ? "Demo Preview" : `ID ${matchResult.profileId.slice(0, 8)}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setEditModalOpen(true)}
              className="px-3.5 sm:px-4 py-2 rounded-full border border-border bg-surface hover:bg-surface-container font-body text-label-sm sm:text-body-sm font-medium text-text-primary flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <SlidersIcon className="w-4 h-4" />
              <span className="hidden sm:inline">Edit Profile &amp; Re-match</span>
              <span className="sm:hidden">Edit Facts</span>
            </button>
            <Link
              href="/onboarding"
              className="px-4 py-2 rounded-full bg-neutral text-surface hover:opacity-90 font-body text-label-sm sm:text-body-sm font-medium transition-opacity"
            >
              New Search
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-6 py-6 sm:py-8 flex flex-col gap-6">
        {/* Warnings Banner */}
        {matchResult.warnings.length > 0 && (
          <div className="px-4 py-3 rounded-xl border border-secondary/30 bg-secondary/5 flex items-start gap-2.5 text-body-sm text-text-primary">
            <AlertIcon className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
            <div className="flex flex-col gap-0.5">
              {matchResult.warnings.map((w, idx) => (
                <span key={idx}>{w}</span>
              ))}
            </div>
          </div>
        )}

        {/* Header & Extracted Profile Facts Summary */}
        <section className="bg-surface border border-border rounded-xl p-6 shadow-sm flex flex-col gap-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-gradient-to-r from-secondary to-accent" />
                <span className="font-body text-label-sm text-text-secondary uppercase tracking-wider">
                  Ranked Relevance Ledger
                </span>
              </div>
              <h1 className="font-headline text-headline-md sm:text-headline-lg text-text-primary tracking-tight">
                Related Founder Profiles
              </h1>
              <p className="font-body text-body-sm text-text-secondary max-w-2xl">
                Hover over any profile to inspect why they are relevant to you. Click a profile to
                open their full dossier and craft a personalized email.
              </p>
            </div>

            <div className="flex items-center gap-4 shrink-0 border-t sm:border-t-0 pt-3 sm:pt-0 border-border-subtle">
              <div className="sm:text-right">
                <div className="font-headline text-headline-sm text-text-primary tabular-nums">
                  {matchResult.meta.returned}{" "}
                  <span className="font-body text-body-sm font-normal text-text-muted">
                    / {matchResult.meta.totalCandidates}
                  </span>
                </div>
                <div className="font-body text-label-sm text-text-muted">
                  matched candidates
                </div>
              </div>
            </div>
          </div>

          {factBuckets.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-4 border-t border-border-subtle">
              {factBuckets.map((bucket) => {
                const Icon = bucket.icon;
                return (
                  <div
                    key={bucket.label}
                    className="p-3 rounded-lg bg-surface-dim border border-border-subtle flex flex-col gap-2"
                  >
                    <div className="flex items-center gap-1.5 text-text-secondary">
                      <Icon className="w-3.5 h-3.5 text-secondary shrink-0" />
                      <span className="font-body text-label-sm font-semibold">
                        {bucket.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {bucket.items.slice(0, 4).map((item, idx) => (
                        <span
                          key={`${item}-${idx}`}
                          className="px-2 py-0.5 rounded-md bg-surface border border-border font-body text-label-sm text-text-primary truncate max-w-full"
                        >
                          {item}
                        </span>
                      ))}
                      {bucket.items.length > 4 && (
                        <span className="px-1.5 py-0.5 font-body text-label-sm text-text-muted">
                          +{bucket.items.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Filter & Search Bar */}
        <section className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="relative flex-1 md:max-w-md">
            <SearchIcon className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by founder, company, sector, or evidence..."
              aria-label="Filter matched profiles"
              className="w-full bg-surface border border-border rounded-full pl-10 pr-4 py-2 font-body text-body-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setSelectedSector("all")}
              className={`px-3.5 py-1.5 rounded-full font-body text-label-sm transition-colors cursor-pointer ${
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
                className={`px-3.5 py-1.5 rounded-full font-body text-label-sm capitalize transition-colors cursor-pointer ${
                  selectedSector === sector
                    ? "bg-neutral text-surface"
                    : "bg-surface border border-border text-text-secondary hover:text-text-primary"
                }`}
              >
                {sector}
              </button>
            ))}
          </div>
        </section>

        {/* Profiles List */}
        {filteredFounders.length === 0 ? (
          <div className="bg-surface border border-border rounded-xl p-10 text-center flex flex-col items-center gap-3">
            <p className="font-headline text-title-lg text-text-primary">
              No founders match the current filter
            </p>
            <p className="font-body text-body-sm text-text-secondary">
              Try clearing your search or sector filter, or adjust your profile facts.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery("");
                setSelectedSector("all");
              }}
              className="mt-1 px-5 py-2 rounded-full bg-neutral text-surface font-body text-body-sm font-medium cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {filteredFounders.map((founder) => {
              const finalPct = formatPct(founder.scores.final);
              const totalOverlaps = Object.values(founder.overlapCounts).reduce(
                (acc, val) => acc + val,
                0
              );
              const isFocused = focusedFounderId === founder.founderId;
              const topEvidence = founder.evidence.slice(0, 2).map(cleanEvidence);

              return (
                <Link
                  key={founder.founderId}
                  href={`/profiles/${encodeURIComponent(founder.founderId)}`}
                  onMouseEnter={(e) => handleMouseMove(e, founder)}
                  onMouseMove={(e) => handleMouseMove(e, founder)}
                  onMouseLeave={() => setHoveredFounder(null)}
                  onFocus={() => setFocusedFounderId(founder.founderId)}
                  onBlur={() => setFocusedFounderId(null)}
                  className="group bg-surface border border-border hover:border-neutral rounded-xl p-5 sm:p-6 shadow-sm hover:shadow-md transition-all flex flex-col gap-3 focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="flex items-center gap-3.5 sm:gap-4 min-w-0">
                      {/* Rank Badge */}
                      <span className="font-mono text-label-sm text-text-muted tabular-nums w-7 shrink-0">
                        #{String(founder.rank).padStart(2, "0")}
                      </span>

                      {/* Monogram Avatar */}
                      <div className="w-12 h-12 rounded-full bg-neutral text-surface flex items-center justify-center font-headline text-body-md font-semibold shrink-0 group-hover:bg-gradient-to-tr group-hover:from-secondary group-hover:to-accent transition-colors">
                        {getInitials(founder.fullName)}
                      </div>

                      {/* Identity */}
                      <div className="min-w-0 flex flex-col gap-0.5">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="font-headline text-title-lg text-text-primary truncate">
                            {founder.fullName}
                          </h2>
                          <span className="px-2.5 py-0.5 rounded-full bg-surface-container border border-border font-body text-label-sm text-text-secondary capitalize">
                            {founder.sector}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-body-sm text-text-secondary flex-wrap">
                          <span className="inline-flex items-center gap-1 font-medium text-text-primary">
                            <BuildingIcon className="w-3.5 h-3.5 text-text-muted shrink-0" />
                            {founder.companyName}
                          </span>
                          {founder.domain && (
                            <>
                              <span className="text-text-muted">·</span>
                              <span className="text-text-muted truncate">{founder.domain}</span>
                            </>
                          )}
                        </div>
                      </div>
                    </div>

                    {/* Right Telemetry */}
                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0 pl-10 sm:pl-0">
                      <div className="flex items-center gap-2">
                        <span className="px-3 py-1 rounded-full bg-surface-dim border border-border font-body text-label-sm text-text-secondary tabular-nums">
                          {totalOverlaps} {totalOverlaps === 1 ? "overlap" : "overlaps"}
                        </span>
                        <span className="px-3 py-1 rounded-full bg-neutral text-surface font-body text-label-sm font-semibold tabular-nums">
                          {finalPct}% match
                        </span>
                      </div>

                      <ArrowForwardIcon className="w-4 h-4 text-text-muted group-hover:text-text-primary group-hover:translate-x-0.5 transition-all" />
                    </div>
                  </div>

                  {/* Mobile inline relevance preview (since touch devices don't hover) */}
                  {topEvidence.length > 0 && (
                    <div className="md:hidden pl-10 pt-2 border-t border-border-subtle flex flex-wrap gap-1.5">
                      {topEvidence.map((ev, i) => (
                        <span
                          key={i}
                          className="font-body text-label-sm text-text-secondary bg-surface-dim px-2.5 py-0.5 rounded-md border border-border"
                        >
                          {ev}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Keyboard Focus Relevance Preview (non-mouse accessible on desktop) */}
                  {isFocused && (
                    <div className="hidden md:flex sm:pl-11 pt-2 border-t border-border-subtle flex-col gap-1">
                      <span className="font-body text-label-sm font-semibold text-secondary">
                        Why {founder.fullName} is relevant:
                      </span>
                      <ul className="flex flex-wrap gap-2">
                        {founder.evidence.length > 0 ? (
                          founder.evidence.map((ev, i) => (
                            <li
                              key={i}
                              className="font-body text-label-sm text-text-secondary bg-surface-dim px-2.5 py-1 rounded-md border border-border"
                            >
                              {cleanEvidence(ev)}
                            </li>
                          ))
                        ) : (
                          <li className="font-body text-label-sm text-text-secondary">
                            Semantic similarity {formatPct(founder.scores.embed)}% in{" "}
                            {founder.sector}
                          </li>
                        )}
                      </ul>
                    </div>
                  )}
                </Link>
              );
            })}
          </div>
        )}
      </main>

      {/* Cursor-following Relevance Box */}
      {hoveredFounder && (
        <div
          role="tooltip"
          style={{
            left: `${cursorPos.x}px`,
            top: `${cursorPos.y}px`,
          }}
          className="fixed z-50 w-[340px] pointer-events-none hidden md:flex flex-col overflow-hidden bg-neutral text-surface rounded-xl shadow-xl border border-neutral/80"
        >
          <div className="h-1 w-full bg-gradient-to-r from-secondary to-accent" />
          <div className="p-4 flex flex-col gap-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="font-body text-label-sm text-surface/70 block">
                  Why {hoveredFounder.fullName} is relevant
                </span>
                <span className="font-headline text-body-md font-semibold text-surface">
                  {hoveredFounder.companyName}
                </span>
              </div>
              <span className="px-2.5 py-0.5 rounded-full bg-gradient-to-r from-secondary to-accent text-surface font-mono text-label-sm font-semibold tabular-nums shrink-0">
                {formatPct(hoveredFounder.scores.final)}%
              </span>
            </div>

            <ul className="flex flex-col gap-1.5 border-t border-surface/15 pt-2.5">
              {hoveredFounder.evidence.length > 0 ? (
                hoveredFounder.evidence.slice(0, 3).map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2 font-body text-label-sm text-surface/90">
                    <span className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5 shrink-0" />
                    <span>{cleanEvidence(item)}</span>
                  </li>
                ))
              ) : (
                <li className="flex items-start gap-2 font-body text-label-sm text-surface/90">
                  <span className="w-1.5 h-1.5 rounded-full bg-secondary mt-1.5 shrink-0" />
                  <span>
                    Semantic profile alignment ({formatPct(hoveredFounder.scores.embed)}%) in{" "}
                    {hoveredFounder.sector}
                  </span>
                </li>
              )}
            </ul>

            <div className="flex items-center justify-between gap-3 pt-2 border-t border-surface/15 font-mono text-label-sm text-surface/75 tabular-nums">
              <span>Fact: {formatPct(hoveredFounder.scores.fact)}%</span>
              <span>Semantic: {formatPct(hoveredFounder.scores.embed)}%</span>
              <span className="text-surface font-sans">Open dossier →</span>
            </div>
          </div>
        </div>
      )}

      {editModalOpen && (
        <EditProfileModal
          open={editModalOpen}
          onClose={() => setEditModalOpen(false)}
          profileId={matchResult.profileId}
          initialFacts={matchResult.factsUsed}
          initialPreferences={matchResult.appliedPreferences}
          isDemoMode={isDemoMode}
          onUpdated={(updated) => setMatchResult(updated, false)}
        />
      )}
    </div>
  );
}
