"use client";

import React from "react";
import { EmailDraftPanel } from "@/components/EmailDraftPanel";
import { CloseIcon, MailIcon } from "@/components/Icons";
import type { FactsDto, FounderMatchDto } from "@/lib/types";

type EmailComposerModalProps = {
  open: boolean;
  onClose: () => void;
  profileId: string;
  founder: FounderMatchDto;
  factsUsed: FactsDto;
  senderName?: string;
  senderRole?: string;
  isDemoMode?: boolean;
};

export function EmailComposerModal({
  open,
  onClose,
  profileId,
  founder,
  factsUsed,
  senderName,
  senderRole,
  isDemoMode = false,
}: EmailComposerModalProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="email-composer-title"
    >
      <div className="w-full max-w-2xl bg-surface border border-border rounded-2xl shadow-xl max-h-[92vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-8 h-8 rounded-lg bg-surface-container flex items-center justify-center text-secondary shrink-0">
              <MailIcon className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <h2
                id="email-composer-title"
                className="font-headline text-[17px] font-bold text-text-primary truncate"
              >
                Email {founder.fullName}
              </h2>
              <p className="font-body text-[12px] text-text-secondary truncate">
                {founder.role ? `${founder.role} at ` : ""}
                {founder.companyName}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close email composer"
            className="p-2 rounded-full hover:bg-surface-container text-text-secondary hover:text-text-primary transition-colors cursor-pointer shrink-0"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto">
          <EmailDraftPanel
            profileId={profileId}
            founder={founder}
            factsUsed={factsUsed}
            senderName={senderName}
            senderRole={senderRole}
            isDemoMode={isDemoMode}
            compact
          />
        </div>
      </div>
    </div>
  );
}
