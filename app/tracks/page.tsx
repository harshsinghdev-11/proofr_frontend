"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import {
  AlertIcon,
  ChevronDownIcon,
  CloseIcon,
  MailIcon,
  SearchIcon,
  SendIcon,
  TrashIcon,
} from "@/components/Icons";
import { useProofr } from "@/context/ProofrContext";
import { ApiClientError } from "@/lib/api";
import { getInitials } from "@/lib/formatters";
import type { EmailTrack, TrackChannel, TrackStatus } from "@/lib/types";

type StatusFilter = "all" | TrackStatus;

const STATUS_TABS: Array<{ id: StatusFilter; label: string }> = [
  { id: "all", label: "All" },
  { id: "sent", label: "Sent" },
  { id: "replied", label: "Replied" },
  { id: "interview", label: "Interview" },
  { id: "archived", label: "Archived" },
];

const CHANNEL_LABELS: Record<TrackChannel, string> = {
  gmail: "Gmail",
  mailto: "Mail app",
  manual: "Manual",
  copy: "Copied",
};

function formatSentDate(iso: string): string {
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function getStatusPillClass(status: TrackStatus): string {
  switch (status) {
    case "replied":
      return "bg-secondary/10 text-secondary border-secondary/25";
    case "interview":
      return "bg-success/10 text-success border-success/25";
    case "archived":
      return "bg-surface-container text-text-muted border-border";
    case "sent":
    default:
      return "bg-surface-dim text-text-primary border-border";
  }
}

export default function TracksPage() {
  const {
    user,
    authChecked,
    tracks,
    tracksLoading,
    changeTrackStatus,
    removeTrack,
  } = useProofr();

  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTrack, setSelectedTrack] = useState<EmailTrack | null>(null);
  const [busyTrackId, setBusyTrackId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const kpis = useMemo(() => {
    const total = tracks.length;
    const replied = tracks.filter((t) => t.status === "replied").length;
    const interviews = tracks.filter((t) => t.status === "interview").length;
    return { total, replied, interviews };
  }, [tracks]);

  const filteredTracks = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return tracks.filter((track) => {
      if (statusFilter !== "all" && track.status !== statusFilter) return false;
      if (!q) return true;
      return (
        track.founderName.toLowerCase().includes(q) ||
        track.founderRole.toLowerCase().includes(q) ||
        track.companyName.toLowerCase().includes(q) ||
        track.toEmail.toLowerCase().includes(q) ||
        track.subject.toLowerCase().includes(q)
      );
    });
  }, [tracks, statusFilter, searchQuery]);

  const handleStatusChange = async (trackId: string, nextStatus: TrackStatus) => {
    setActionError(null);
    setBusyTrackId(trackId);
    try {
      const updated = await changeTrackStatus(trackId, nextStatus);
      if (updated && selectedTrack?.trackId === trackId) {
        setSelectedTrack(updated);
      }
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Could not update outreach status right now."
      );
    } finally {
      setBusyTrackId(null);
    }
  };

  const handleDelete = async (trackId: string) => {
    setActionError(null);
    setBusyTrackId(trackId);
    try {
      await removeTrack(trackId);
      if (selectedTrack?.trackId === trackId) {
        setSelectedTrack(null);
      }
    } catch (err) {
      setActionError(
        err instanceof ApiClientError
          ? err.message
          : "Could not delete outreach entry right now."
      );
    } finally {
      setBusyTrackId(null);
    }
  };

  return (
    <AppShell>
      <main className="flex-1 w-full max-w-5xl mx-auto px-4 sm:px-8 py-7 sm:py-9 flex flex-col gap-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3">
          <div>
            <h1 className="font-headline text-[26px] sm:text-[32px] font-bold text-text-primary tracking-tight leading-tight">
              Outreach Tracks
            </h1>
            <p className="font-body text-[14px] text-text-secondary mt-1">
              Keep tabs on every founder email you&apos;ve sent and update reply progress.
            </p>
          </div>

          <Link
            href="/dashboard"
            className="px-4 py-2 rounded-full bg-neutral text-surface hover:opacity-90 font-body text-[13px] font-medium transition-opacity self-start sm:self-auto"
          >
            Back to matches
          </Link>
        </div>

        {/* Unauthenticated Gate */}
        {authChecked && !user ? (
          <div className="bg-surface border border-border rounded-2xl p-8 sm:p-10 text-center flex flex-col items-center gap-4 shadow-sm">
            <div className="w-11 h-11 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
              <SendIcon className="w-5 h-5" />
            </div>
            <div className="max-w-md flex flex-col gap-1.5">
              <h2 className="font-headline text-[20px] font-bold text-text-primary">
                Sign in to track your outreach
              </h2>
              <p className="font-body text-[14px] text-text-secondary leading-relaxed">
                Emails you send via Gmail, Mail app, or Mark as Sent are saved automatically to your
                account.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/login?next=/tracks"
                className="px-6 py-2.5 rounded-full bg-neutral text-surface font-body text-[14px] font-medium hover:opacity-90 transition-opacity"
              >
                Sign in
              </Link>
              <Link
                href="/signup?next=/tracks"
                className="px-5 py-2.5 rounded-full border border-border bg-surface hover:bg-surface-container font-body text-[14px] font-medium text-text-primary transition-colors"
              >
                Create account
              </Link>
            </div>
          </div>
        ) : (
          <>
            {/* Summary KPI Strip */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 flex flex-col gap-1">
                <span className="font-body text-[12px] font-medium text-text-muted uppercase tracking-wider">
                  Total Emailed
                </span>
                <span className="font-headline text-[28px] font-bold text-text-primary tabular-nums">
                  {kpis.total}
                </span>
              </div>
              <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 flex flex-col gap-1">
                <span className="font-body text-[12px] font-medium text-text-muted uppercase tracking-wider">
                  Replied
                </span>
                <span className="font-headline text-[28px] font-bold text-secondary tabular-nums">
                  {kpis.replied}
                </span>
              </div>
              <div className="bg-surface border border-border rounded-2xl p-4 sm:p-5 flex flex-col gap-1">
                <span className="font-body text-[12px] font-medium text-text-muted uppercase tracking-wider">
                  Interviews
                </span>
                <span className="font-headline text-[28px] font-bold text-success tabular-nums">
                  {kpis.interviews}
                </span>
              </div>
            </div>

            {actionError && (
              <div
                role="alert"
                className="flex items-center gap-2 px-4 py-3 rounded-xl border border-error/30 bg-error/5 text-error font-body text-[13px]"
              >
                <AlertIcon className="w-4 h-4 shrink-0" />
                <span>{actionError}</span>
              </div>
            )}

            {/* Search & Status Filter Tabs */}
            <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
              <div className="relative flex-1 md:max-w-sm">
                <SearchIcon className="w-4 h-4 text-text-muted absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search founder, company, email, or subject..."
                  aria-label="Filter outreach tracks"
                  className="w-full bg-surface border border-border rounded-lg pl-9 pr-3.5 py-2 font-body text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
                />
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                {STATUS_TABS.map((tab) => {
                  const count =
                    tab.id === "all"
                      ? tracks.length
                      : tracks.filter((t) => t.status === tab.id).length;
                  const active = statusFilter === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setStatusFilter(tab.id)}
                      className={`px-3 py-1.5 rounded-full font-body text-[12px] font-medium transition-colors cursor-pointer ${
                        active
                          ? "bg-neutral text-surface"
                          : "bg-surface border border-border text-text-secondary hover:text-text-primary"
                      }`}
                    >
                      {tab.label} ({count})
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Tracks List / Empty / Loading */}
            {!authChecked || tracksLoading ? (
              <div className="bg-surface border border-border rounded-2xl p-8 text-center font-body text-[14px] text-text-secondary">
                Loading outreach history...
              </div>
            ) : tracks.length === 0 ? (
              <div className="bg-surface border border-border rounded-2xl p-10 text-center flex flex-col items-center gap-3">
                <div className="w-11 h-11 rounded-full bg-surface-container flex items-center justify-center text-text-secondary">
                  <MailIcon className="w-5 h-5" />
                </div>
                <p className="font-headline text-[18px] font-semibold text-text-primary">
                  No outreach tracked yet
                </p>
                <p className="font-body text-[14px] text-text-secondary max-w-md">
                  Open any matched founder and click Send in Gmail, Mail app, or Mark as Sent to log
                  your email here.
                </p>
                <Link
                  href="/dashboard"
                  className="mt-1 px-5 py-2 rounded-full bg-neutral text-surface font-body text-[13px] font-medium hover:opacity-90 transition-opacity"
                >
                  Browse matched founders
                </Link>
              </div>
            ) : filteredTracks.length === 0 ? (
              <div className="bg-surface border border-border rounded-2xl p-10 text-center flex flex-col items-center gap-3">
                <p className="font-headline text-[18px] font-semibold text-text-primary">
                  No outreach matches your filter
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery("");
                    setStatusFilter("all");
                  }}
                  className="px-5 py-2 rounded-full bg-neutral text-surface font-body text-[13px] font-medium cursor-pointer"
                >
                  Clear filters
                </button>
              </div>
            ) : (
              <div className="bg-surface border border-border rounded-2xl divide-y divide-border overflow-hidden shadow-sm">
                {filteredTracks.map((track) => {
                  const isBusy = busyTrackId === track.trackId;
                  return (
                    <div
                      key={track.trackId}
                      className="p-4 sm:px-6 sm:py-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-surface-dim/60 transition-colors"
                    >
                      {/* Left: Founder + Email Info */}
                      <div className="flex items-start gap-3.5 min-w-0 flex-1">
                        <div className="w-10 h-10 rounded-full bg-neutral text-surface flex items-center justify-center font-headline text-[13px] font-semibold shrink-0 mt-0.5">
                          {getInitials(track.founderName)}
                        </div>

                        <div className="min-w-0 flex-1 flex flex-col gap-1">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="font-headline text-[16px] font-semibold text-text-primary">
                              {track.founderName}
                            </span>
                            <span className="px-2 py-0.5 rounded-md bg-surface-container border border-border font-body text-[11px] font-medium text-text-secondary">
                              {CHANNEL_LABELS[track.channel] ?? track.channel}
                            </span>
                            <span className="font-body text-[12px] text-text-muted">
                              {formatSentDate(track.sentAt)}
                            </span>
                          </div>

                          <p className="font-body text-[13px] text-text-secondary truncate">
                            {track.founderRole ? `${track.founderRole} at ` : ""}
                            <span className="font-medium text-text-primary">
                              {track.companyName}
                            </span>
                            {track.toEmail ? ` · ${track.toEmail}` : ""}
                          </p>

                          <p className="font-body text-[13px] text-text-muted truncate">
                            <span className="font-medium text-text-secondary">Subject:</span>{" "}
                            {track.subject}
                          </p>
                        </div>
                      </div>

                      {/* Right: Status Select + View Email + Delete */}
                      <div className="flex flex-wrap items-center justify-between sm:justify-end gap-2.5 pl-13 lg:pl-0 shrink-0">
                        <div className="relative">
                          <select
                            aria-label={`Status for ${track.founderName}`}
                            value={track.status}
                            disabled={isBusy}
                            onChange={(e) =>
                              void handleStatusChange(
                                track.trackId,
                                e.target.value as TrackStatus
                              )
                            }
                            className={`appearance-none border rounded-lg pl-3 pr-8 py-1.5 font-body text-[12.5px] font-medium capitalize focus:outline-none focus:border-neutral cursor-pointer disabled:opacity-50 ${getStatusPillClass(
                              track.status
                            )}`}
                          >
                            <option value="sent">Sent</option>
                            <option value="replied">Replied</option>
                            <option value="interview">Interview</option>
                            <option value="archived">Archived</option>
                          </select>
                          <ChevronDownIcon className="w-3.5 h-3.5 text-text-muted pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2" />
                        </div>

                        <button
                          type="button"
                          onClick={() => setSelectedTrack(track)}
                          className="px-3.5 py-1.5 rounded-lg border border-border bg-surface hover:border-neutral hover:bg-surface-container font-body text-[12.5px] font-medium text-text-primary transition-colors cursor-pointer"
                        >
                          View Email
                        </button>

                        <button
                          type="button"
                          disabled={isBusy}
                          onClick={() => void handleDelete(track.trackId)}
                          aria-label={`Delete outreach to ${track.founderName}`}
                          className="p-2 rounded-lg border border-border bg-surface text-text-muted hover:text-error hover:border-error/40 transition-colors cursor-pointer disabled:opacity-50"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        )}
      </main>

      {/* View Email Modal */}
      {selectedTrack && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-neutral/40 backdrop-blur-[2px] p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="view-track-email-title"
          onClick={() => setSelectedTrack(null)}
        >
          <div
            className="w-full max-w-2xl bg-surface border border-border rounded-2xl shadow-xl max-h-[90vh] flex flex-col overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-6 py-4 border-b border-border">
              <div className="min-w-0">
                <h2
                  id="view-track-email-title"
                  className="font-headline text-[18px] font-bold text-text-primary truncate"
                >
                  Email to {selectedTrack.founderName}
                </h2>
                <p className="font-body text-[13px] text-text-secondary truncate">
                  {selectedTrack.companyName} · {CHANNEL_LABELS[selectedTrack.channel]} ·{" "}
                  {formatSentDate(selectedTrack.sentAt)}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedTrack(null)}
                aria-label="Close email preview"
                className="p-2 rounded-full hover:bg-surface-container text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
              >
                <CloseIcon className="w-4 h-4" />
              </button>
            </div>

            <div className="p-6 overflow-y-auto flex flex-col gap-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] bg-surface-dim border border-border rounded-xl p-4">
                <div>
                  <span className="text-text-muted text-[11px] uppercase tracking-wider block">
                    To
                  </span>
                  <span className="font-medium text-text-primary break-all">
                    {selectedTrack.toEmail || "—"}
                  </span>
                </div>
                <div>
                  <span className="text-text-muted text-[11px] uppercase tracking-wider block">
                    Status
                  </span>
                  <span className="font-medium text-text-primary capitalize">
                    {selectedTrack.status}
                  </span>
                </div>
                <div className="sm:col-span-2 pt-2 border-t border-border-subtle">
                  <span className="text-text-muted text-[11px] uppercase tracking-wider block">
                    Subject
                  </span>
                  <span className="font-medium text-text-primary">
                    {selectedTrack.subject}
                  </span>
                </div>
              </div>

              <div className="bg-surface-dim border border-border rounded-xl p-4 sm:p-5">
                <pre className="whitespace-pre-wrap font-body text-[14px] text-text-primary leading-relaxed">
                  {selectedTrack.body}
                </pre>
              </div>
            </div>

            <div className="px-6 py-4 border-t border-border flex items-center justify-between gap-3">
              <Link
                href={`/profiles/${encodeURIComponent(selectedTrack.founderId)}`}
                onClick={() => setSelectedTrack(null)}
                className="font-body text-[13px] font-medium text-secondary hover:underline underline-offset-4"
              >
                Open founder profile
              </Link>
              <button
                type="button"
                onClick={() => setSelectedTrack(null)}
                className="px-5 py-2 rounded-full bg-neutral text-surface font-body text-[13px] font-medium hover:opacity-90 transition-opacity cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  );
}
