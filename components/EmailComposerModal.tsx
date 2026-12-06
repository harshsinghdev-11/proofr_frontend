"use client";

import React, { useMemo, useState } from "react";
import { CheckCircleIcon, CloseIcon, CopyIcon, ExternalLinkIcon, MailIcon } from "@/components/Icons";
import type { FactsDto, FounderMatchDto } from "@/lib/types";

type ToneKey = "warm" | "technical" | "concise";

type EmailComposerModalProps = {
  open: boolean;
  onClose: () => void;
  founder: FounderMatchDto;
  factsUsed: FactsDto;
  senderName?: string;
  senderRole?: string;
};

function cleanEvidenceLine(line: string): string {
  return line.replace(/\s*\(founder:\s*[^)]+\)\s*$/i, "").trim();
}

function buildDraft(
  tone: ToneKey,
  founder: FounderMatchDto,
  factsUsed: FactsDto,
  senderName?: string,
  senderRole?: string
): { subject: string; body: string } {
  const firstName = founder.fullName.split(" ")[0] || founder.fullName;
  const cleanedEvidence = founder.evidence.map(cleanEvidenceLine).filter(Boolean);
  const topEvidence = cleanedEvidence[0] || `our shared focus in ${founder.sector}`;
  const secondaryEvidence = cleanedEvidence[1] || null;
  const topSkills = factsUsed.skills.slice(0, 3).join(", ");
  const signatureName = senderName?.trim() || "Your Name";
  const roleClause = senderRole?.trim() ? ` (${senderRole.trim()})` : "";

  if (tone === "technical") {
    return {
      subject: `${founder.companyName} × ${topSkills || founder.sector} — quick note`,
      body: `Hi ${firstName},

I've been following what you're building at ${founder.companyName} in ${founder.sector} (${founder.domain}).

Looking at our backgrounds, there's direct overlap around ${topEvidence.toLowerCase()}${
        secondaryEvidence ? ` and ${secondaryEvidence.toLowerCase()}` : ""
      }.${
        topSkills ? ` My hands-on experience spans ${topSkills}.` : ""
      }

Would love to swap notes on the technical roadmap at ${founder.companyName} or explore if there's a fit to collaborate. Open to a brief 15-minute chat next week?

Best,
${signatureName}${roleClause}`,
    };
  }

  if (tone === "concise") {
    return {
      subject: `Quick hello re: ${founder.companyName}`,
      body: `Hi ${firstName},

Noticed our overlap around ${topEvidence.toLowerCase()} while exploring teams in ${founder.sector}.

Really admire what you're shipping at ${founder.companyName}. Would you be open to a quick 15-minute intro call?

Best,
${signatureName}${roleClause}`,
    };
  }

  return {
    subject: `Admiring ${founder.companyName} + shared background in ${founder.sector}`,
    body: `Hi ${firstName},

I came across ${founder.companyName} while looking into founders building in ${founder.sector}, and your work stood out immediately.

There's a strong thread between our backgrounds — especially ${topEvidence.toLowerCase()}${
      secondaryEvidence ? ` as well as ${secondaryEvidence.toLowerCase()}` : ""
    }.${
      factsUsed.companies.length > 0
        ? ` Previously, I've worked with ${factsUsed.companies.slice(0, 2).join(" and ")}.`
        : ""
    }

I'd love to hear how you're thinking about the next phase at ${founder.companyName} and see if I could be helpful. Would you be up for a quick coffee or 15-minute call?

Warmly,
${signatureName}${roleClause}`,
  };
}

export function EmailComposerModal({
  open,
  onClose,
  founder,
  factsUsed,
  senderName,
  senderRole,
}: EmailComposerModalProps) {
  const suggestedEmail = useMemo(() => {
    const first = (founder.fullName.split(" ")[0] || "founder").toLowerCase().replace(/[^a-z0-9]/g, "");
    return founder.domain ? `${first}@${founder.domain}` : "";
  }, [founder.domain, founder.fullName]);

  const initialDraft = useMemo(
    () => buildDraft("warm", founder, factsUsed, senderName, senderRole),
    [founder, factsUsed, senderName, senderRole]
  );

  const [tone, setTone] = useState<ToneKey>("warm");
  const [recipient, setRecipient] = useState(suggestedEmail);
  const [subject, setSubject] = useState(initialDraft.subject);
  const [body, setBody] = useState(initialDraft.body);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  const handleToneChange = (nextTone: ToneKey) => {
    setTone(nextTone);
    const nextDraft = buildDraft(nextTone, founder, factsUsed, senderName, senderRole);
    setSubject(nextDraft.subject);
    setBody(nextDraft.body);
  };

  const handleCopy = async () => {
    const fullText = `To: ${recipient}\nSubject: ${subject}\n\n${body}`;
    try {
      await navigator.clipboard.writeText(fullText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard fallback ignored if blocked
    }
  };

  const mailtoHref = `mailto:${encodeURIComponent(recipient)}?subject=${encodeURIComponent(
    subject
  )}&body=${encodeURIComponent(body)}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-composer-title"
    >
      <div className="w-full max-w-2xl bg-surface border border-border rounded-xl shadow-xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
              <MailIcon className="w-4 h-4" />
            </div>
            <div>
              <h2 id="email-composer-title" className="font-headline text-title-lg text-text-primary">
                Personalized Email to {founder.fullName}
              </h2>
              <p className="font-body text-label-sm text-text-secondary">
                Grounded in your matched evidence with {founder.companyName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close email composer"
            className="p-2 rounded-full hover:bg-surface-container text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex flex-col gap-4">
          {/* Tone selector */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="font-body text-label-sm text-text-secondary">Draft tone</span>
            <div className="flex items-center gap-2">
              {(
                [
                  { id: "warm", label: "Warm & Personal" },
                  { id: "technical", label: "Technical Peer" },
                  { id: "concise", label: "Ultra Concise" },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  onClick={() => handleToneChange(option.id)}
                  className={`px-3 py-1 rounded-full font-body text-label-sm transition-colors cursor-pointer ${
                    tone === option.id
                      ? "bg-neutral text-surface"
                      : "bg-surface-container text-text-secondary hover:text-text-primary"
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email-to" className="font-body text-label-sm font-medium text-text-primary">
              To (suggested from company domain — verify before sending)
            </label>
            <input
              id="email-to"
              type="email"
              value={recipient}
              onChange={(e) => setRecipient(e.target.value)}
              className="w-full bg-surface border border-border rounded-lg px-3.5 py-2 font-body text-body-sm text-text-primary focus:outline-none focus:border-neutral"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email-subject" className="font-body text-label-sm font-medium text-text-primary">
              Subject
            </label>
            <input
              id="email-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              className="w-full bg-surface border border-border rounded-lg px-3.5 py-2 font-body text-body-sm text-text-primary focus:outline-none focus:border-neutral"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="email-body" className="font-body text-label-sm font-medium text-text-primary">
              Message
            </label>
            <textarea
              id="email-body"
              rows={9}
              value={body}
              onChange={(e) => setBody(e.target.value)}
              className="w-full bg-surface border border-border rounded-lg px-3.5 py-2.5 font-body text-body-sm text-text-primary leading-relaxed focus:outline-none focus:border-neutral"
            />
          </div>
        </div>

        <div className="px-6 py-4 border-t border-border bg-surface-dim flex flex-wrap items-center justify-between gap-3">
          <span className="font-body text-label-sm text-text-muted">
            Opens your default mail client or copies the draft.
          </span>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={handleCopy}
              className="px-4 py-2 rounded-full border border-border bg-surface hover:bg-surface-container font-body text-body-sm font-medium text-text-primary flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              {copied ? (
                <>
                  <CheckCircleIcon className="w-4 h-4 text-success" />
                  <span>Copied</span>
                </>
              ) : (
                <>
                  <CopyIcon className="w-4 h-4" />
                  <span>Copy Draft</span>
                </>
              )}
            </button>

            <a
              href={mailtoHref}
              className="px-6 py-2 rounded-full bg-neutral text-surface hover:opacity-90 font-body text-body-sm font-medium flex items-center gap-1.5 transition-opacity"
            >
              <MailIcon className="w-4 h-4" />
              <span>Send Email</span>
              <ExternalLinkIcon className="w-3.5 h-3.5 opacity-80" />
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}
