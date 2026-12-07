"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertIcon,
  CheckCircleIcon,
  CopyIcon,
  ExternalLinkIcon,
  MailIcon,
  RefreshCwIcon,
  SendIcon,
} from "@/components/Icons";
import { useProofr } from "@/context/ProofrContext";
import { draftPersonalizedEmail } from "@/lib/api";
import { cleanEvidenceText } from "@/lib/formatters";
import type { DraftEmailTone, FactsDto, FounderMatchDto, TrackChannel } from "@/lib/types";

export type EmailDraftPanelProps = {
  profileId: string;
  founder: FounderMatchDto;
  factsUsed: FactsDto;
  senderName?: string;
  senderRole?: string;
  isDemoMode?: boolean;
  compact?: boolean;
};

function buildFallbackDraft(
  tone: DraftEmailTone,
  founder: FounderMatchDto,
  factsUsed: FactsDto,
  senderName?: string,
  senderRole?: string,
  customNote?: string
): { subject: string; body: string } {
  const firstName = founder.fullName.split(" ")[0] || founder.fullName;
  const cleanedEvidence = founder.evidence.map(cleanEvidenceText).filter(Boolean);
  const topEvidence = cleanedEvidence[0] || `our shared focus in ${founder.sector}`;
  const secondaryEvidence = cleanedEvidence[1] || null;
  const topSkills = factsUsed.skills.slice(0, 3).join(", ");
  const signatureName = senderName?.trim() || "Your Name";
  const roleClause = senderRole?.trim() ? ` (${senderRole.trim()})` : "";
  const extraLine = customNote?.trim() ? `\n\n${customNote.trim()}` : "";

  if (tone === "technical") {
    return {
      subject: `${founder.companyName} / ${topSkills || founder.sector}`,
      body: `Hi ${firstName},

I've been following what you're building at ${founder.companyName}${
        founder.domain ? ` (${founder.domain})` : ""
      }.

Looking at our backgrounds, we overlap on ${topEvidence.toLowerCase()}${
        secondaryEvidence ? ` and ${secondaryEvidence.toLowerCase()}` : ""
      }.${topSkills ? ` Most of my hands-on work is in ${topSkills}.` : ""}${extraLine}

Would love to swap notes on what you're building at ${founder.companyName}. Open to a quick 15-minute chat next week?

Best,
${signatureName}${roleClause}`,
    };
  }

  if (tone === "warm") {
    return {
      subject: `Quick hello re: ${founder.companyName}`,
      body: `Hi ${firstName},

I found ${founder.companyName} while looking into teams building in ${founder.sector}, and your work stood out.

We share a lot of common threads — especially ${topEvidence.toLowerCase()}${
        secondaryEvidence ? ` and ${secondaryEvidence.toLowerCase()}` : ""
      }.${
        factsUsed.companies.length > 0
          ? ` Previously, I worked with ${factsUsed.companies.slice(0, 2).join(" and ")}.`
          : ""
      }${extraLine}

I'd love to learn more about where you're taking ${founder.companyName} and see if I can help. Up for a brief 15-minute call?

Best,
${signatureName}${roleClause}`,
    };
  }

  return {
    subject: `Quick question re: ${founder.companyName}`,
    body: `Hi ${firstName},

Noticed we both share experience with ${topEvidence.toLowerCase()} in ${founder.sector}.${extraLine}

Really like what you're building at ${founder.companyName}. Open to a quick 15-minute intro call?

Best,
${signatureName}${roleClause}`,
  };
}

export function EmailDraftPanel({
  profileId,
  founder,
  factsUsed,
  senderName,
  senderRole,
  isDemoMode = false,
  compact = false,
}: EmailDraftPanelProps) {
  const defaultEmail = useMemo(() => {
    if (founder.email?.trim()) return founder.email.trim();
    const first = (founder.fullName.split(" ")[0] || "founder")
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "");
    return founder.domain ? `${first}@${founder.domain}` : "";
  }, [founder.domain, founder.email, founder.fullName]);

  const initialDraft = useMemo(
    () => buildFallbackDraft("concise", founder, factsUsed, senderName, senderRole),
    [founder, factsUsed, senderName, senderRole]
  );

  const [tone, setTone] = useState<DraftEmailTone>("concise");
  const [customNote, setCustomNote] = useState("");
  const [candidateName, setCandidateName] = useState(senderName ?? "");
  const [recipient, setRecipient] = useState(defaultEmail);
  const [emailLabel, setEmailLabel] = useState(founder.emailLabel ?? "");
  const [subject, setSubject] = useState(initialDraft.subject);
  const [body, setBody] = useState(initialDraft.body);
  const [evidenceUsed, setEvidenceUsed] = useState<string[]>(
    founder.evidence.map(cleanEvidenceText)
  );
  const [usedFallback, setUsedFallback] = useState(false);

  const { user, logEmailTrack } = useProofr();

  const [loading, setLoading] = useState(false);
  const [slowNotice, setSlowNotice] = useState(false);
  const [draftError, setDraftError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [tracking, setTracking] = useState(false);
  const [trackedKey, setTrackedKey] = useState<string | null>(null);
  const [trackError, setTrackError] = useState<string | null>(null);

  const abortRef = useRef<AbortController | null>(null);
  const hasAutoFetchedRef = useRef(false);
  const trackingInFlightRef = useRef(false);
  const lastTrackedKeyRef = useRef<string | null>(null);

  const generateDraft = useCallback(
    async (nextTone: DraftEmailTone, note: string, name: string) => {
      if (isDemoMode || !profileId) {
        const local = buildFallbackDraft(
          nextTone,
          founder,
          factsUsed,
          name,
          senderRole,
          note
        );
        setSubject(local.subject);
        setBody(local.body);
        setUsedFallback(true);
        return;
      }

      abortRef.current?.abort();
      const controller = new AbortController();
      abortRef.current = controller;

      setLoading(true);
      setSlowNotice(false);
      setDraftError(null);

      const slowTimer = window.setTimeout(() => setSlowNotice(true), 4000);

      try {
        const res = await draftPersonalizedEmail({
          profileId,
          founderId: founder.founderId,
          tone: nextTone,
          customNote: note,
          senderName: name,
          signal: controller.signal,
        });
        window.clearTimeout(slowTimer);

        if (res.toEmail) setRecipient(res.toEmail);
        if (res.emailLabel !== undefined) setEmailLabel(res.emailLabel);
        if (res.subject) setSubject(res.subject);
        if (res.body) setBody(res.body);
        if (Array.isArray(res.evidenceUsed) && res.evidenceUsed.length > 0) {
          setEvidenceUsed(res.evidenceUsed.map(cleanEvidenceText));
        }
        setUsedFallback(Boolean(res.usedFallback));
      } catch (err) {
        window.clearTimeout(slowTimer);
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setDraftError(
          "This service runs on a free hosting plan and today's compute quota looks exhausted — we loaded an editable template below so your outreach doesn't wait on free-tier GPUs."
        );
        const local = buildFallbackDraft(
          nextTone,
          founder,
          factsUsed,
          name,
          senderRole,
          note
        );
        setSubject(local.subject);
        setBody(local.body);
        setUsedFallback(true);
      } finally {
        setLoading(false);
      }
    },
    [factsUsed, founder, isDemoMode, profileId, senderRole]
  );

  useEffect(() => {
    if (hasAutoFetchedRef.current) return;
    hasAutoFetchedRef.current = true;
    generateDraft("concise", "", senderName ?? "");

    return () => {
      abortRef.current?.abort();
    };
  }, [generateDraft, senderName]);

  const handleToneChange = (nextTone: DraftEmailTone) => {
    setTone(nextTone);
    generateDraft(nextTone, customNote, candidateName);
  };

  const handleCopy = async () => {
    const fullText = `To: ${recipient}\nSubject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked
    }
  };

  const currentTrackKey = `${founder.founderId}::${recipient.trim()}::${subject.trim()}`;
  const isTracked = trackedKey === currentTrackKey;

  const handleTrack = async (channel: TrackChannel) => {
    if (!user || isDemoMode) return;
    if (trackingInFlightRef.current || lastTrackedKeyRef.current === currentTrackKey) {
      return;
    }

    trackingInFlightRef.current = true;
    setTracking(true);
    setTrackError(null);
    try {
      const created = await logEmailTrack({
        profileId: profileId || user.latestProfileId || "manual",
        founderId: founder.founderId,
        founderName: founder.fullName,
        founderRole: founder.role ?? "",
        companyName: founder.companyName,
        sector: founder.sector ?? "",
        toEmail: recipient.trim(),
        subject: subject.trim(),
        body,
        channel,
      });
      if (created) {
        lastTrackedKeyRef.current = currentTrackKey;
        setTrackedKey(currentTrackKey);
      }
    } catch {
      setTrackError("Could not log this email in Tracks right now.");
    } finally {
      trackingInFlightRef.current = false;
      setTracking(false);
    }
  };

  const gmailTargetEmail = "harsh123kuntal@gmail.com";

  const gmailHref =
    `https://mail.google.com/mail/?view=cm&fs=1` +
    `&to=${encodeURIComponent(gmailTargetEmail)}` +
    `&su=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`;

  const mailtoHref =
    `mailto:${encodeURIComponent(recipient)}` +
    `?subject=${encodeURIComponent(subject)}` +
    `&body=${encodeURIComponent(body)}`;

  return (
    <div className="flex flex-col gap-4">
      {/* Tone + Regenerate Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          {(
            [
              { id: "concise", label: "Concise" },
              { id: "warm", label: "Warm" },
              { id: "technical", label: "Technical" },
            ] as const
          ).map((option) => (
            <button
              key={option.id}
              type="button"
              disabled={loading}
              onClick={() => handleToneChange(option.id)}
              className={`px-3 py-1.5 rounded-lg font-body text-[12px] font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                tone === option.id
                  ? "bg-neutral text-surface"
                  : "bg-surface-container text-text-secondary hover:text-text-primary"
              }`}
            >
              {option.label}
            </button>
          ))}
        </div>

        <button
          type="button"
          disabled={loading}
          onClick={() => generateDraft(tone, customNote, candidateName)}
          className="px-3 py-1.5 rounded-lg border border-border bg-surface hover:border-neutral font-body text-[12px] font-medium text-text-primary inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
        >
          <RefreshCwIcon className={`w-3.5 h-3.5 text-text-secondary ${loading ? "animate-spin" : ""}`} />
          <span>{loading ? "Writing..." : "Rewrite draft"}</span>
        </button>
      </div>

      {/* Sign-off & Custom Note */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <input
          type="text"
          value={candidateName}
          onChange={(e) => setCandidateName(e.target.value)}
          placeholder="Your name (sign-off)"
          aria-label="Your name for sign-off"
          className="bg-surface border border-border rounded-lg px-3 py-2 font-body text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral"
        />
        <input
          type="text"
          value={customNote}
          onChange={(e) => setCustomNote(e.target.value)}
          placeholder="Add a personal line before rewriting..."
          aria-label="Personal note"
          className="bg-surface border border-border rounded-lg px-3 py-2 font-body text-[13px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral"
        />
      </div>

      {loading && (
        <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-secondary/5 border border-secondary/20 font-body text-[13px] text-text-primary">
          <span className="w-3.5 h-3.5 rounded-full border-2 border-secondary border-t-transparent animate-spin shrink-0" />
          <span>
            {slowNotice
              ? "Writing your draft — first request can take 15–30 seconds while the server wakes up."
              : "Writing your email based on shared experience..."}
          </span>
        </div>
      )}

      {draftError && (
        <div className="flex items-start gap-2 px-3.5 py-2.5 rounded-lg bg-error/5 border border-error/25 font-body text-[13px] text-error">
          <AlertIcon className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{draftError}</span>
        </div>
      )}

      {/* To */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="email-to" className="font-body text-[12px] font-medium text-text-secondary">
            To
          </label>
          {emailLabel === "demo" ? (
            <span className="font-body text-[11px] text-text-muted">
              Sample address — replace before sending
            </span>
          ) : emailLabel ? (
            <span className="font-body text-[11px] text-success capitalize">
              {emailLabel} email
            </span>
          ) : null}
        </div>
        <input
          id="email-to"
          type="email"
          value={recipient}
          onChange={(e) => setRecipient(e.target.value)}
          className="w-full bg-surface border border-border rounded-lg px-3.5 py-2 font-body text-[14px] text-text-primary focus:outline-none focus:border-neutral"
        />
      </div>

      {/* Subject */}
      <div className="flex flex-col gap-1.5">
        <label htmlFor="email-subject" className="font-body text-[12px] font-medium text-text-secondary">
          Subject
        </label>
        <input
          id="email-subject"
          type="text"
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
          className="w-full bg-surface border border-border rounded-lg px-3.5 py-2 font-body text-[14px] text-text-primary focus:outline-none focus:border-neutral"
        />
      </div>

      {/* Body */}
      <div className="flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2">
          <label htmlFor="email-body" className="font-body text-[12px] font-medium text-text-secondary">
            Message
          </label>
          {usedFallback && !draftError && (
            <span className="font-body text-[11px] text-text-muted">Editable template</span>
          )}
        </div>
        <textarea
          id="email-body"
          rows={compact ? 8 : 10}
          value={body}
          onChange={(e) => setBody(e.target.value)}
          className="w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 font-body text-[14px] text-text-primary leading-relaxed focus:outline-none focus:border-neutral"
        />
      </div>

      {evidenceUsed.length > 0 && (
        <div className="flex flex-wrap items-center gap-1.5 text-[12px] text-text-muted">
          <span>Points included:</span>
          {evidenceUsed.slice(0, 3).map((ev, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded-md bg-surface-container text-text-secondary"
            >
              {ev}
            </span>
          ))}
        </div>
      )}

      {isTracked && (
        <div className="flex items-center justify-between gap-2 px-3.5 py-2 rounded-xl bg-success/10 border border-success/25 text-success font-body text-[12.5px] font-medium">
          <span className="inline-flex items-center gap-1.5">
            <CheckCircleIcon className="w-4 h-4 shrink-0" />
            <span>Tracked in outreach</span>
          </span>
          <Link
            href="/tracks"
            className="text-text-primary hover:text-secondary underline underline-offset-4 text-[12px]"
          >
            View in Tracks
          </Link>
        </div>
      )}

      {trackError && (
        <div className="flex items-start gap-2 px-3.5 py-2 rounded-lg bg-error/5 border border-error/25 font-body text-[12.5px] text-error">
          <AlertIcon className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{trackError}</span>
        </div>
      )}

      {/* Send Actions */}
      <div className="pt-3 border-t border-border-subtle flex flex-wrap items-center justify-between gap-2.5">
        <button
          type="button"
          onClick={handleCopy}
          className="px-4 py-2 rounded-lg border border-border bg-surface hover:border-neutral font-body text-[13px] font-medium text-text-primary flex items-center gap-1.5 transition-colors cursor-pointer"
        >
          {copied ? (
            <>
              <CheckCircleIcon className="w-4 h-4 text-success" />
              <span>Copied</span>
            </>
          ) : (
            <>
              <CopyIcon className="w-4 h-4" />
              <span>Copy</span>
            </>
          )}
        </button>

        <div className="flex flex-wrap items-center gap-2">
          {user && !isDemoMode && (
            <button
              type="button"
              disabled={tracking || isTracked}
              onClick={() => void handleTrack("manual")}
              className="px-3.5 py-2 rounded-lg border border-border bg-surface hover:border-neutral font-body text-[13px] font-medium text-text-primary flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-55 disabled:cursor-default"
            >
              {isTracked ? (
                <>
                  <CheckCircleIcon className="w-3.5 h-3.5 text-success" />
                  <span>Sent</span>
                </>
              ) : (
                <>
                  <SendIcon className="w-3.5 h-3.5 text-secondary" />
                  <span>{tracking ? "Saving..." : "Mark as Sent"}</span>
                </>
              )}
            </button>
          )}

          <a
            href={mailtoHref}
            onClick={() => void handleTrack("mailto")}
            className="px-4 py-2 rounded-lg border border-border bg-surface hover:border-neutral font-body text-[13px] font-medium text-text-primary flex items-center gap-1.5 transition-colors"
          >
            <MailIcon className="w-4 h-4" />
            <span>Mail app</span>
          </a>

          <a
            href={gmailHref}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => void handleTrack("gmail")}
            className="px-5 py-2 rounded-full bg-neutral text-surface hover:opacity-90 font-body text-[13px] font-medium flex items-center gap-1.5 transition-opacity"
          >
            <MailIcon className="w-4 h-4" />
            <span>Send in Gmail</span>
            <ExternalLinkIcon className="w-3.5 h-3.5 opacity-80" />
          </a>
        </div>
      </div>
    </div>
  );
}
