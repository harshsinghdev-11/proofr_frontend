"use client";

import React, { useState } from "react";
import { AlertIcon, ChevronDownIcon, CloseIcon } from "@/components/Icons";
import { TagInput } from "@/components/TagInput";
import { ApiClientError, matchWithExistingProfile } from "@/lib/api";
import type { FactsDto, MatchPreferences, MatchResponse } from "@/lib/types";

type EditProfileModalProps = {
  open: boolean;
  onClose: () => void;
  profileId: string;
  initialFacts: FactsDto;
  initialPreferences: MatchPreferences;
  fullName?: string;
  onUpdated: (response: MatchResponse) => void;
};

export function EditProfileModal({
  open,
  onClose,
  profileId,
  initialFacts,
  initialPreferences,
  fullName,
  onUpdated,
}: EditProfileModalProps) {
  const [facts, setFacts] = useState<FactsDto>(initialFacts);
  const [topK, setTopK] = useState<number>(initialPreferences.topK ?? 10);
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
      setError("Keep at least one skill, company, school, or interest.");
      return;
    }

    setSaving(true);
    setError(null);
    try {
      const updated = await matchWithExistingProfile({
        profileId,
        factsOverride: facts,
        fullName,
        preferences: {
          ...initialPreferences,
          topK,
          minScore: 0,
          useEmbedding: true,
        },
      });
      onUpdated(updated);
      onClose();
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("Could not update matches right now.");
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
      <div className="w-full max-w-2xl bg-surface border border-border rounded-2xl shadow-xl max-h-[90vh] flex flex-col overflow-hidden">
        <div className="flex items-center justify-between px-6 py-4 border-b border-border">
          <div>
            <h2 id="edit-facts-title" className="font-headline text-[18px] font-bold text-text-primary">
              Edit your background
            </h2>
            <p className="font-body text-[13px] text-text-secondary">
              Update any extracted details and re-run your founder matches.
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
              label="Skills & tools"
              placeholder="Add skill..."
              values={facts.skills}
              onChange={(skills) => setFacts((prev) => ({ ...prev, skills }))}
            />
            <TagInput
              id="edit-companies"
              label="Companies & roles"
              placeholder="Add company..."
              values={facts.companies}
              onChange={(companies) => setFacts((prev) => ({ ...prev, companies }))}
            />
            <TagInput
              id="edit-education"
              label="Education"
              placeholder="Add school..."
              values={facts.education}
              onChange={(education) => setFacts((prev) => ({ ...prev, education }))}
            />
            <TagInput
              id="edit-interests"
              label="Industries & interests"
              placeholder="Add topic..."
              values={facts.interests}
              onChange={(interests) => setFacts((prev) => ({ ...prev, interests }))}
            />
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-3 border-t border-border-subtle">
            <label
              htmlFor="edit-topk"
              className="font-body text-[14px] font-medium text-text-primary"
            >
              Number of founders to show
            </label>
            <div className="relative w-full sm:w-48">
              <select
                id="edit-topk"
                value={topK}
                onChange={(e) => setTopK(Number(e.target.value))}
                className="w-full appearance-none bg-surface border border-border rounded-lg pl-3 pr-9 py-2 font-body text-[14px] text-text-primary focus:outline-none focus:border-neutral cursor-pointer"
              >
                <option value={5}>Top 5 founders</option>
                <option value={10}>Top 10 founders</option>
                <option value={20}>Top 20 founders</option>
              </select>
              <ChevronDownIcon className="w-4 h-4 text-text-muted pointer-events-none absolute right-3 top-1/2 -translate-y-1/2" />
            </div>
          </div>

          {error && (
            <div
              role="alert"
              className="flex items-center gap-2 px-4 py-3 rounded-lg border border-error/30 bg-error/5 text-error font-body text-[14px]"
            >
              <AlertIcon className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-border">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-full border border-border text-text-secondary hover:text-text-primary font-body text-[14px] font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-6 py-2 rounded-full bg-neutral text-surface hover:opacity-90 disabled:opacity-50 font-body text-[14px] font-medium transition-opacity cursor-pointer"
            >
              {saving ? "Updating..." : "Save & update matches"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
