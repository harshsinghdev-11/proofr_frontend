"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertIcon,
  ArrowBackIcon,
  ArrowForwardIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  CheckIcon,
  ClockIcon,
  EditNoteIcon,
  FilePdfIcon,
  GraduationCapIcon,
  TargetIcon,
  UploadFileIcon,
} from "@/components/Icons";
import { OnboardingHeader } from "@/components/OnboardingHeader";
import { TagInput } from "@/components/TagInput";
import { useProofr } from "@/context/ProofrContext";

const MAX_CV_BYTES = 10 * 1024 * 1024;

function formatFileSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function OnboardingPage() {
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const manualSectionRef = useRef<HTMLElement | null>(null);

  const {
    mode,
    setMode,
    cvFile,
    cvFileMeta,
    setCvFile,
    manualProfile,
    setManualProfile,
    matchResult,
  } = useProofr();

  const [isDragging, setIsDragging] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const hasManualFacts =
    manualProfile.education.length > 0 ||
    manualProfile.companies.length > 0 ||
    manualProfile.skills.length > 0 ||
    manualProfile.interests.length > 0;

  const validateAndSetFile = (file: File | null) => {
    setErrorMsg(null);
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg("Only PDF resumes are supported in v1. Please select a .pdf file.");
      return;
    }
    if (file.size === 0) {
      setErrorMsg("The selected PDF file is empty.");
      return;
    }
    if (file.size > MAX_CV_BYTES) {
      setErrorMsg("PDF must be 10 MB or smaller.");
      return;
    }
    setMode("cv");
    setCvFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0] ?? null;
    validateAndSetFile(droppedFile);
  };

  const handleSelectManual = () => {
    setMode("manual");
    setErrorMsg(null);
    window.setTimeout(() => {
      manualSectionRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }, 60);
  };

  const handleContinue = () => {
    setErrorMsg(null);
    if (mode === "cv") {
      if (!cvFile) {
        setErrorMsg("Upload your PDF CV first, or switch to Build Profile.");
        return;
      }
      router.push("/questions");
      return;
    }

    if (!hasManualFacts) {
      setErrorMsg(
        "Add at least one education, company, skill, or interest so we can match you with founders."
      );
      return;
    }
    router.push("/questions");
  };

  const activeFileName = cvFile?.name ?? cvFileMeta?.name ?? null;
  const activeFileSize = cvFile?.size ?? cvFileMeta?.size ?? null;
  const needsFileReattach = mode === "cv" && !cvFile && Boolean(cvFileMeta);

  return (
    <div className="min-h-screen flex flex-col bg-surface-dim text-text-primary">
      <OnboardingHeader
        step={1}
        rightAction={
          matchResult
            ? { label: "View matches", href: "/dashboard" }
            : {
                label: "Load sample",
                onClick: () => {
                  setMode("manual");
                  setErrorMsg(null);
                  setManualProfile({
                    fullName: "Harsh Singh",
                    education: ["B.Tech CSE, JSS Academy Noida"],
                    companies: ["Engineering Intern at Example Pvt Ltd"],
                    skills: ["Python", "FastAPI", "Developer Tools", "Payments"],
                    interests: ["Fintech", "B2B SaaS", "Financial Literacy"],
                  });
                },
              }
        }
      />

      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        <div className="w-full max-w-3xl flex flex-col items-center gap-8">
          <div className="text-center flex flex-col gap-2.5 max-w-xl px-2">
            <span className="inline-flex items-center self-center gap-1.5 px-3 py-1 rounded-full bg-surface border border-border font-body text-label-sm text-text-secondary">
              <span className="w-1.5 h-1.5 rounded-full bg-secondary" />
              Profile Setup
            </span>
            <h1 className="font-headline text-headline-md sm:text-headline-lg text-text-primary tracking-tight">
              How should we set up your profile?
            </h1>
            <p className="font-body text-body-sm sm:text-body-md text-text-secondary">
              Choose how Proofr learns about your background to surface the most relevant founders.
            </p>
          </div>

          {/* Two Square Option Boxes */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full items-stretch">
            {/* Square Box 1: Upload CV */}
            <div
              role="button"
              tabIndex={0}
              onClick={() => {
                setMode("cv");
                setErrorMsg(null);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setMode("cv");
                  setErrorMsg(null);
                }
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              className={`relative group min-h-[290px] md:aspect-square bg-surface rounded-xl p-7 sm:p-8 flex flex-col items-center justify-center text-center gap-4 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral min-w-0 ${
                mode === "cv"
                  ? "border-2 border-neutral shadow-md"
                  : "border border-border hover:border-neutral/60 hover:shadow-md"
              } ${isDragging ? "ring-2 ring-secondary bg-surface-container" : ""}`}
            >
              {/* Selection indicator */}
              <div
                className={`absolute top-4 right-4 w-6 h-6 rounded-full flex items-center justify-center border transition-colors ${
                  mode === "cv"
                    ? "bg-neutral border-neutral text-surface"
                    : "border-border bg-surface-dim text-transparent"
                }`}
              >
                <CheckIcon className="w-3.5 h-3.5" />
              </div>

              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                  mode === "cv"
                    ? "bg-neutral text-surface"
                    : "bg-surface-container text-text-primary group-hover:bg-neutral/10"
                }`}
              >
                <UploadFileIcon className="w-7 h-7" />
              </div>

              <div className="flex flex-col gap-1.5 max-w-xs">
                <h2 className="font-headline text-headline-sm text-text-primary">Upload CV</h2>
                <p className="font-body text-body-sm text-text-secondary leading-relaxed">
                  Drop your PDF resume to extract education, companies, skills, and interests
                  automatically.
                </p>
              </div>

              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,application/pdf"
                className="hidden"
                onChange={(e) => validateAndSetFile(e.target.files?.[0] ?? null)}
              />

              {activeFileName && cvFile ? (
                <div className="flex flex-col items-center gap-2 w-full max-w-[260px]">
                  <div className="w-full px-3.5 py-2 rounded-full bg-surface-dim border border-border font-body text-label-sm text-text-primary flex items-center justify-center gap-2 min-w-0">
                    <FilePdfIcon className="w-4 h-4 text-secondary shrink-0" />
                    <span className="truncate font-medium">{activeFileName}</span>
                    {activeFileSize !== null && (
                      <span className="text-text-muted shrink-0 tabular-nums">
                        {formatFileSize(activeFileSize)}
                      </span>
                    )}
                  </div>
                  <div className="flex items-center gap-3 text-label-sm">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        fileInputRef.current?.click();
                      }}
                      className="font-body text-text-secondary underline underline-offset-2 hover:text-text-primary cursor-pointer"
                    >
                      Replace PDF
                    </button>
                    <span className="text-border">·</span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCvFile(null);
                      }}
                      className="font-body text-text-muted hover:text-error cursor-pointer transition-colors"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center gap-1.5">
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setMode("cv");
                      fileInputRef.current?.click();
                    }}
                    className="px-4 py-2 rounded-full bg-surface-dim border border-border hover:border-neutral font-body text-label-sm font-medium text-text-primary flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <CheckCircleIcon
                      className={`w-4 h-4 ${mode === "cv" ? "text-secondary" : "text-text-muted"}`}
                    />
                    <span className="truncate max-w-[200px]">
                      {needsFileReattach
                        ? `Re-select ${activeFileName}`
                        : "Choose PDF · Max 10 MB"}
                    </span>
                  </button>
                  <span className="font-body text-label-sm text-text-muted">
                    or drag and drop PDF here
                  </span>
                </div>
              )}
            </div>

            {/* Square Box 2: Build Profile */}
            <div
              role="button"
              tabIndex={0}
              onClick={handleSelectManual}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  handleSelectManual();
                }
              }}
              className={`relative group min-h-[290px] md:aspect-square bg-surface rounded-xl p-7 sm:p-8 flex flex-col items-center justify-center text-center gap-4 transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral min-w-0 ${
                mode === "manual"
                  ? "border-2 border-neutral shadow-md"
                  : "border border-border hover:border-neutral/60 hover:shadow-md"
              }`}
            >
              {/* Selection indicator */}
              <div
                className={`absolute top-4 right-4 w-6 h-6 rounded-full flex items-center justify-center border transition-colors ${
                  mode === "manual"
                    ? "bg-neutral border-neutral text-surface"
                    : "border-border bg-surface-dim text-transparent"
                }`}
              >
                <CheckIcon className="w-3.5 h-3.5" />
              </div>

              <div
                className={`w-14 h-14 rounded-full flex items-center justify-center transition-colors ${
                  mode === "manual"
                    ? "bg-neutral text-surface"
                    : "bg-surface-container text-text-primary group-hover:bg-neutral/10"
                }`}
              >
                <EditNoteIcon className="w-7 h-7" />
              </div>

              <div className="flex flex-col gap-1.5 max-w-xs">
                <h2 className="font-headline text-headline-sm text-text-primary">Build Profile</h2>
                <p className="font-body text-body-sm text-text-secondary leading-relaxed">
                  Enter your education, past companies, skills, and interests directly in structured
                  fields.
                </p>
              </div>

              <div className="px-4 py-2 rounded-full bg-surface-dim border border-border font-body text-label-sm text-text-secondary flex items-center gap-1.5">
                {mode === "manual" ? (
                  <>
                    <CheckCircleIcon
                      className={`w-4 h-4 ${hasManualFacts ? "text-success" : "text-secondary"}`}
                    />
                    <span className="text-text-primary font-medium">
                      {hasManualFacts
                        ? "Selected · Profile details ready"
                        : "Selected · Fill details below"}
                    </span>
                  </>
                ) : (
                  <>
                    <ClockIcon className="w-4 h-4 text-text-muted" />
                    <span className="text-text-muted">Takes ~2 minutes</span>
                  </>
                )}
              </div>
            </div>
          </div>

          {/* Inline Profile Builder Panel when "Build Profile" is active */}
          {mode === "manual" && (
            <section
              ref={manualSectionRef}
              aria-label="Manual Profile Builder"
              className="w-full bg-surface border border-border rounded-xl p-6 sm:p-8 shadow-sm flex flex-col gap-6"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-border pb-4">
                <div>
                  <h3 className="font-headline text-title-lg text-text-primary">
                    Build your structured profile
                  </h3>
                  <p className="font-body text-body-sm text-text-secondary">
                    Add facts across any bucket below. Press Enter or click Add to save each item.
                  </p>
                </div>
                <span className="px-3 py-1 rounded-full bg-surface-container font-body text-label-sm text-text-secondary self-start sm:self-auto">
                  {hasManualFacts ? "Ready to continue" : "Add at least 1 fact"}
                </span>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="full-name"
                  className="font-body text-body-sm font-medium text-text-primary"
                >
                  Full name
                </label>
                <input
                  id="full-name"
                  type="text"
                  value={manualProfile.fullName ?? ""}
                  onChange={(e) =>
                    setManualProfile((prev) => ({ ...prev, fullName: e.target.value }))
                  }
                  placeholder="e.g. Harsh Singh"
                  className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 font-body text-body-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-text-muted">
                    <TargetIcon className="w-4 h-4 text-secondary" />
                    <span className="font-body text-label-sm uppercase tracking-wider">Core Capabilities</span>
                  </div>
                  <TagInput
                    id="skills-input"
                    label="Skills"
                    placeholder="e.g. Python, FastAPI"
                    values={manualProfile.skills}
                    onChange={(skills) => setManualProfile((prev) => ({ ...prev, skills }))}
                    suggestions={["Python", "FastAPI", "TypeScript", "Payments", "Developer Tools"]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-text-muted">
                    <CheckCircleIcon className="w-4 h-4 text-secondary" />
                    <span className="font-body text-label-sm uppercase tracking-wider">Focus Areas</span>
                  </div>
                  <TagInput
                    id="interests-input"
                    label="Interests & domains"
                    placeholder="e.g. Fintech, B2B SaaS"
                    values={manualProfile.interests}
                    onChange={(interests) => setManualProfile((prev) => ({ ...prev, interests }))}
                    suggestions={["Fintech", "Devtools", "Edtech", "B2B SaaS", "Financial Literacy"]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-text-muted">
                    <GraduationCapIcon className="w-4 h-4 text-secondary" />
                    <span className="font-body text-label-sm uppercase tracking-wider">Academic</span>
                  </div>
                  <TagInput
                    id="education-input"
                    label="Education"
                    placeholder="e.g. IIT Bombay, B.Tech CSE"
                    values={manualProfile.education}
                    onChange={(education) => setManualProfile((prev) => ({ ...prev, education }))}
                    suggestions={["IIT Bombay", "IIT Delhi", "BITS Pilani"]}
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="flex items-center gap-1.5 text-text-muted">
                    <BriefcaseIcon className="w-4 h-4 text-secondary" />
                    <span className="font-body text-label-sm uppercase tracking-wider">Work History</span>
                  </div>
                  <TagInput
                    id="companies-input"
                    label="Companies & experience"
                    placeholder="e.g. Razorpay, Compilelane"
                    values={manualProfile.companies}
                    onChange={(companies) => setManualProfile((prev) => ({ ...prev, companies }))}
                    suggestions={["Razorpay", "Early-stage Startup"]}
                  />
                </div>
              </div>
            </section>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="w-full flex items-center gap-2.5 px-4 py-3 rounded-lg border border-error/30 bg-error/5 text-error font-body text-body-sm"
            >
              <AlertIcon className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="w-full flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border">
            {matchResult ? (
              <Link
                href="/dashboard"
                className="font-body text-body-sm text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
              >
                <ArrowBackIcon className="w-4 h-4" />
                <span>Back to dashboard</span>
              </Link>
            ) : (
              <Link
                href="/"
                className="font-body text-body-sm text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
              >
                <ArrowBackIcon className="w-4 h-4" />
                <span>Back to home</span>
              </Link>
            )}

            <button
              type="button"
              onClick={handleContinue}
              className="w-full sm:w-auto justify-center bg-neutral text-surface hover:opacity-90 rounded-full py-3 px-8 font-body text-body-sm font-medium transition-opacity flex items-center gap-2 cursor-pointer shadow-sm"
            >
              <span>
                {mode === "cv" ? "Continue with CV Upload" : "Continue to Questions"}
              </span>
              <ArrowForwardIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
