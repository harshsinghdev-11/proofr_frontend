"use client";

import React, { useState } from "react";
import { AlertIcon, CloseIcon } from "@/components/Icons";
import { TagInput } from "@/components/TagInput";
import { ApiClientError, matchWithExistingProfile } from "@/lib/api";
import type { FactsDto, MatchPreferences, MatchResponse } from "@/lib/types";

type EditProfileModalProps = {
  open: boolean;
  onClose: () => void;
  profileId: string;
  initialFacts: FactsDto;
  initialPreferences: MatchPreferences;
  isDemoMode: boolean;
  onUpdated: (response: MatchResponse) => void;
};

export function EditProfileModal({
  open,
  onClose,
  profileId,
  initialFacts,
  initialPreferences,
  isDemoMode,
  onUpdated,
}: EditProfileModalProps) {
  const [facts, setFacts] = useState<FactsDto>(initialFacts);
  const [topK, setTopK] = useState<number>(initialPreferences.topK ?? 10);
  const [useEmbedding, setUseEmbedding] = useState<boolean>(
    initialPreferences.useEmbedding ?? true
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const hasAnyFact =
    facts.education.length > 0 ||
    facts.companies.length > 0 ||
    facts.skills.length > 0 ||
    facts.interests.length > 0;

  const handleSaveAndRematch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hasAnyFact) {
      setError("Keep at least one skill, interest, education, or company fact.");
      return;
    }
    if (isDemoMode) {
      setError(
        "You are currently viewing offline sample data. Start the backend (`uv run proofr-api`) and run a fresh match to re-match existing profile IDs."
      );
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const updated = await matchWithExistingProfile({
        profileId,
        factsOverride: facts,
        preferences: {
          ...initialPreferences,
          topK,
          useEmbedding,
        },
      });
      onUpdated(updated);
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(`${err.code}: ${err.message}`);
      } else {
        setError("Failed to re-match profile.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-neutral/40 backdrop-blur-[2px] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="edit-facts-title"
    >
      <div className="w-full max-w-2xl bg-surface border border-border rounded-xl shadow-xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2 id="edit-facts-title" className="font-headline text-title-lg text-text-primary">
              Edit Profile Facts &amp; Re-match
            </h2>
            <p className="font-body text-label-sm text-text-muted font-mono">
              profileId: {profileId}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="p-2 rounded-full hover:bg-surface-container text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSaveAndRematch} className="p-6 overflow-y-auto flex flex-col gap-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <TagInput
              id="edit-skills"
              label="Skills"
              placeholder="Add skill..."
              values={facts.skills}
              onChange={(skills) => setFacts((prev) => ({ ...prev, skills }))}
            />
            <TagInput
              id="edit-interests"
              label="Interests"
              placeholder="Add interest..."
              values={facts.interests}
              onChange={(interests) => setFacts((prev) => ({ ...prev, interests }))}
            />
            <TagInput
              id="edit-education"
              label="Education"
              placeholder="Add institution..."
              values={facts.education}
              onChange={(education) => setFacts((prev) => ({ ...prev, education }))}
            />
            <TagInput
              id="edit-companies"
              label="Companies"
              placeholder="Add company..."
              values={facts.companies}
              onChange={(companies) => setFacts((prev) => ({ ...prev, companies }))}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-border-subtle">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="edit-topk"
                className="font-body text-body-sm font-medium text-text-primary"
              >
                Max matches (topK)
              </label>
              <select
                id="edit-topk"
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
                className="bg-surface border border-border rounded-lg px-3 py-2 font-body text-body-sm text-text-primary focus:outline-none focus:border-neutral"
              >
                <option value={5}>5</option>
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
              </select>
            </div>

            <div className="flex flex-col justify-end">
              <label className="flex items-center gap-2.5 px-3 py-2 rounded-lg border border-border bg-surface-dim cursor-pointer">
                <input
                  type="checkbox"
                  checked={useEmbedding}
                  onChange={(e) => setUseEmbedding(e.target.checked)}
                  className="rounded border-border text-neutral focus:ring-neutral"
                />
                <span className="font-body text-body-sm text-text-primary">
                  Use semantic embeddings
                </span>
              </label>
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 px-4 py-3 rounded-lg border border-error/30 bg-error/5 text-error font-body text-body-sm"
            >
              <AlertIcon className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-full border border-border text-text-secondary hover:text-text-primary font-body text-body-sm font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 rounded-full bg-neutral text-surface hover:opacity-90 disabled:opacity-50 font-body text-body-sm font-medium transition-opacity cursor-pointer"
            >
              {saving ? "Re-matching..." : "Save & Re-match"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
