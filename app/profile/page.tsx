"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AppShell } from "@/components/AppShell";
import {
  AlertIcon,
  CheckCircleIcon,
  UploadFileIcon,
  UserIcon,
} from "@/components/Icons";
import { TagInput } from "@/components/TagInput";
import { useProofr } from "@/context/ProofrContext";
import { ApiClientError, updateUserProfile } from "@/lib/api";
import type { AuthUser, FactsDto } from "@/lib/types";

function ProfileEditorForm({ user }: { user: AuthUser }) {
  const {
    setAuthenticatedUser,
    setManualProfile,
    setQuestionMeta,
    updateFactsUsed,
  } = useProofr();

  const [fullName, setFullName] = useState(user.fullName ?? "");
  const [currentRole, setCurrentRole] = useState(user.currentRole ?? "");
  const [facts, setFacts] = useState<FactsDto>({
    skills: user.facts?.skills ?? [],
    companies: user.facts?.companies ?? [],
    education: user.facts?.education ?? [],
    interests: user.facts?.interests ?? [],
    fullName: user.facts?.fullName ?? "",
    email: user.facts?.email ?? "",
    phone: user.facts?.phone ?? "",
    location: user.facts?.location ?? "",
    links: user.facts?.links ?? [],
    summary: user.facts?.summary ?? "",
    roles: user.facts?.roles ?? [],
    projects: user.facts?.projects ?? [],
    certifications: user.facts?.certifications ?? [],
    achievements: user.facts?.achievements ?? [],
    publications: user.facts?.publications ?? [],
    languages: user.facts?.languages ?? [],
    volunteering: user.facts?.volunteering ?? [],
    otherSections: user.facts?.otherSections ?? {},
  });

  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSavedBanner(false);

    const trimmedName = fullName.trim();
    if (!trimmedName) {
      setError("Full name cannot be empty.");
      return;
    }

    setSaving(true);
    try {
      const updated = await updateUserProfile({
        fullName: trimmedName,
        currentRole: currentRole.trim(),
        facts,
      });
      setAuthenticatedUser(updated);
      setManualProfile((prev) => ({
        ...prev,
        fullName: updated.fullName,
        skills: updated.facts.skills,
        companies: updated.facts.companies,
        education: updated.facts.education,
        interests: updated.facts.interests,
      }));
      setQuestionMeta((prev) => ({
        ...prev,
        currentRole: updated.currentRole,
      }));
      updateFactsUsed(updated.facts);
      setSavedBanner(true);
    } catch (err) {
      if (err instanceof ApiClientError) {
        setError(err.message);
      } else {
        setError("Could not save profile changes right now.");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSave} className="flex flex-col gap-6">
      {/* CV / Profile ID Card */}
      <div className="bg-surface border border-border rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
        <div className="flex flex-col gap-1 min-w-0">
          <span className="font-body text-[11px] font-semibold uppercase tracking-wider text-text-muted">
            Active CV Profile ID
          </span>
          <span className="font-mono text-[13px] text-text-primary break-all">
            {user.latestProfileId ? user.latestProfileId : "No CV uploaded yet"}
          </span>
          <span className="font-body text-[12px] text-text-secondary">
            Account email: {user.email}
          </span>
        </div>

        <Link
          href="/onboarding"
          className="px-4 py-2.5 rounded-full border border-border bg-surface hover:border-neutral hover:bg-surface-container font-body text-[13px] font-medium text-text-primary inline-flex items-center gap-2 transition-colors self-start sm:self-auto shrink-0"
        >
          <UploadFileIcon className="w-4 h-4 text-secondary" />
          <span>Upload new CV</span>
        </Link>
      </div>

      {/* Confirmation Banner */}
      {savedBanner && (
        <div
          role="status"
          className="flex items-center justify-between gap-3 px-4 py-3 rounded-xl bg-success/10 border border-success/25 text-success font-body text-[13px] font-medium"
        >
          <span className="inline-flex items-center gap-2">
            <CheckCircleIcon className="w-4 h-4 shrink-0" />
            <span>Profile saved. Your changes are synced to your account.</span>
          </span>
          <Link
            href="/dashboard"
            className="text-text-primary hover:text-secondary underline underline-offset-4 text-[12.5px] shrink-0"
          >
            View matches
          </Link>
        </div>
      )}

      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 px-4 py-3 rounded-xl border border-error/30 bg-error/5 text-error font-body text-[13px]"
        >
          <AlertIcon className="w-4 h-4 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      {/* Identity Section */}
      <section className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-5">
        <div>
          <h2 className="font-headline text-[18px] font-bold text-text-primary">
            Personal details
          </h2>
          <p className="font-body text-[13px] text-text-secondary">
            Used to personalize your outreach drafts and email sign-off.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="profile-full-name"
              className="font-body text-[13px] font-medium text-text-primary"
            >
              Full name
            </label>
            <input
              id="profile-full-name"
              type="text"
              required
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                setSavedBanner(false);
              }}
              placeholder="Your full name"
              className="w-full bg-surface border border-border rounded-lg px-3.5 py-2 font-body text-[14px] text-text-primary focus:outline-none focus:border-neutral transition-colors"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="profile-current-role"
              className="font-body text-[13px] font-medium text-text-primary"
            >
              Current role
            </label>
            <input
              id="profile-current-role"
              type="text"
              value={currentRole}
              onChange={(e) => {
                setCurrentRole(e.target.value);
                setSavedBanner(false);
              }}
              placeholder="e.g. Full-stack Engineer, Product Designer"
              className="w-full bg-surface border border-border rounded-lg px-3.5 py-2 font-body text-[14px] text-text-primary focus:outline-none focus:border-neutral transition-colors"
            />
          </div>
        </div>
      </section>

      {/* Extracted CV Facts Section */}
      <section className="bg-surface border border-border rounded-2xl p-6 shadow-sm flex flex-col gap-5">
        <div>
          <h2 className="font-headline text-[18px] font-bold text-text-primary">
            CV background &amp; facts
          </h2>
          <p className="font-body text-[13px] text-text-secondary">
            Edit your skills, past companies, schools, and interests used for founder matching.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <TagInput
            id="profile-skills"
            label="Skills & tools"
            placeholder="Add skill..."
            values={facts.skills}
            onChange={(skills) => {
              setFacts((prev) => ({ ...prev, skills }));
              setSavedBanner(false);
            }}
          />
          <TagInput
            id="profile-companies"
            label="Companies & roles"
            placeholder="Add company..."
            values={facts.companies}
            onChange={(companies) => {
              setFacts((prev) => ({ ...prev, companies }));
              setSavedBanner(false);
            }}
          />
          <TagInput
            id="profile-education"
            label="Education"
            placeholder="Add school..."
            values={facts.education}
            onChange={(education) => {
              setFacts((prev) => ({ ...prev, education }));
              setSavedBanner(false);
            }}
          />
          <TagInput
            id="profile-interests"
            label="Industries & interests"
            placeholder="Add topic..."
            values={facts.interests}
            onChange={(interests) => {
              setFacts((prev) => ({ ...prev, interests }));
              setSavedBanner(false);
            }}
          />
          <TagInput
            id="profile-roles"
            label="Roles held"
            placeholder="Add role..."
            values={facts.roles ?? []}
            onChange={(roles) => {
              setFacts((prev) => ({ ...prev, roles }));
              setSavedBanner(false);
            }}
          />
          <TagInput
            id="profile-projects"
            label="Projects"
            placeholder="Add project..."
            values={facts.projects ?? []}
            onChange={(projects) => {
              setFacts((prev) => ({ ...prev, projects }));
              setSavedBanner(false);
            }}
          />
          <TagInput
            id="profile-certifications"
            label="Certifications"
            placeholder="Add certification..."
            values={facts.certifications ?? []}
            onChange={(certifications) => {
              setFacts((prev) => ({ ...prev, certifications }));
              setSavedBanner(false);
            }}
          />
          <TagInput
            id="profile-achievements"
            label="Awards & achievements"
            placeholder="Add achievement..."
            values={facts.achievements ?? []}
            onChange={(achievements) => {
              setFacts((prev) => ({ ...prev, achievements }));
              setSavedBanner(false);
            }}
          />
          <TagInput
            id="profile-languages"
            label="Spoken languages"
            placeholder="Add language..."
            values={facts.languages ?? []}
            onChange={(languages) => {
              setFacts((prev) => ({ ...prev, languages }));
              setSavedBanner(false);
            }}
          />
          <TagInput
            id="profile-links"
            label="Links (GitHub, LinkedIn, Portfolio)"
            placeholder="Add URL..."
            values={facts.links ?? []}
            onChange={(links) => {
              setFacts((prev) => ({ ...prev, links }));
              setSavedBanner(false);
            }}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            htmlFor="profile-summary"
            className="font-body text-[13px] font-medium text-text-primary"
          >
            Resume summary
          </label>
          <textarea
            id="profile-summary"
            rows={3}
            value={facts.summary ?? ""}
            onChange={(e) => {
              setFacts((prev) => ({ ...prev, summary: e.target.value }));
              setSavedBanner(false);
            }}
            placeholder="Short summary extracted from your CV..."
            className="w-full bg-surface border border-border rounded-lg px-3.5 py-2 font-body text-[13px] text-text-primary focus:outline-none focus:border-neutral transition-colors"
          />
        </div>

        {(facts.email || facts.phone || facts.location || (facts.publications?.length ?? 0) > 0 || (facts.volunteering?.length ?? 0) > 0 || Object.keys(facts.otherSections ?? {}).length > 0) && (
          <div className="pt-4 border-t border-border-subtle flex flex-col gap-3">
            <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
              Additional extracted CV sections
            </span>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13px] text-text-secondary">
              {facts.email && (
                <div>
                  <span className="font-medium text-text-primary">CV Email: </span>
                  <span>{facts.email}</span>
                </div>
              )}
              {facts.phone && (
                <div>
                  <span className="font-medium text-text-primary">Phone: </span>
                  <span>{facts.phone}</span>
                </div>
              )}
              {facts.location && (
                <div>
                  <span className="font-medium text-text-primary">Location: </span>
                  <span>{facts.location}</span>
                </div>
              )}
              {(facts.publications?.length ?? 0) > 0 && (
                <div>
                  <span className="font-medium text-text-primary">Publications: </span>
                  <span>{facts.publications?.join("; ")}</span>
                </div>
              )}
              {(facts.volunteering?.length ?? 0) > 0 && (
                <div>
                  <span className="font-medium text-text-primary">Volunteering: </span>
                  <span>{facts.volunteering?.join("; ")}</span>
                </div>
              )}
              {Object.entries(facts.otherSections ?? {}).map(([sec, items]) => (
                <div key={sec}>
                  <span className="font-medium text-text-primary">{sec}: </span>
                  <span>{items.join("; ")}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="pt-4 border-t border-border-subtle flex items-center justify-end gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-full bg-neutral text-surface hover:opacity-90 disabled:opacity-50 font-body text-[14px] font-medium transition-opacity cursor-pointer"
          >
            {saving ? "Saving..." : "Save profile"}
          </button>
        </div>
      </section>
    </form>
  );
}

export default function ProfilePage() {
  const { user, authChecked } = useProofr();

  return (
    <AppShell>
      <main className="flex-1 w-full max-w-4xl mx-auto px-4 sm:px-8 py-7 sm:py-9 flex flex-col gap-6">
        <div>
          <h1 className="font-headline text-[26px] sm:text-[32px] font-bold text-text-primary tracking-tight leading-tight">
            Your Profile
          </h1>
          <p className="font-body text-[14px] text-text-secondary mt-1">
            Manage your account details, CV facts, and matching background.
          </p>
        </div>

        {!authChecked ? (
          <div className="bg-surface border border-border rounded-2xl p-8 text-center font-body text-[14px] text-text-secondary">
            Loading your profile...
          </div>
        ) : !user ? (
          <div className="bg-surface border border-border rounded-2xl p-8 sm:p-10 text-center flex flex-col items-center gap-4 shadow-sm">
            <div className="w-11 h-11 rounded-full bg-surface-container flex items-center justify-center text-text-primary">
              <UserIcon className="w-5 h-5" />
            </div>
            <div className="max-w-md flex flex-col gap-1.5">
              <h2 className="font-headline text-[20px] font-bold text-text-primary">
                Sign in to manage your profile
              </h2>
              <p className="font-body text-[14px] text-text-secondary leading-relaxed">
                Create an account or sign in to save your CV facts and sync matches across sessions.
              </p>
            </div>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
              <Link
                href="/login?next=/profile"
                className="px-6 py-2.5 rounded-full bg-neutral text-surface font-body text-[14px] font-medium hover:opacity-90 transition-opacity"
              >
                Sign in
              </Link>
              <Link
                href="/signup?next=/profile"
                className="px-5 py-2.5 rounded-full border border-border bg-surface hover:bg-surface-container font-body text-[14px] font-medium text-text-primary transition-colors"
              >
                Create account
              </Link>
            </div>
          </div>
        ) : (
          <ProfileEditorForm
            key={`${user.userId}-${user.updatedAt}`}
            user={user}
          />
        )}
      </main>
    </AppShell>
  );
}
