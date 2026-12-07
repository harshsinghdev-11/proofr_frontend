"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertIcon,
  ArrowBackIcon,
  ArrowForwardIcon,
  CheckIcon,
  EditNoteIcon,
  FilePdfIcon,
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
  const [showBuilder, setShowBuilder] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const totalManualFacts =
    manualProfile.education.length +
    manualProfile.companies.length +
    manualProfile.skills.length +
    manualProfile.interests.length;

  const hasManualFacts = totalManualFacts > 0;

  const validateAndSetFile = (file: File | null) => {
    setErrorMsg(null);
    if (!file) return;
    if (!file.name.toLowerCase().endsWith(".pdf")) {
      setErrorMsg("Only PDF files are supported. Choose a .pdf resume.");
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
    setShowBuilder(false);
    setCvFile(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files?.[0] ?? null;
    validateAndSetFile(droppedFile);
  };

  const handleFillSample = () => {
    setMode("manual");
    setShowBuilder(true);
    setErrorMsg(null);
    setManualProfile({
      fullName: "Harsh Singh",
      education: ["B.Tech CSE, JSS Academy Noida"],
      companies: ["Engineering Intern at Example Pvt Ltd"],
      skills: ["Python", "FastAPI", "Developer Tools", "Payments"],
      interests: ["Fintech", "B2B SaaS", "Financial Literacy"],
    });
  };

  const handleContinue = () => {
    setErrorMsg(null);
    if (mode === "cv" && !showBuilder) {
      if (!cvFile) {
        setErrorMsg("Upload your PDF CV first, or switch to Build Profile.");
        return;
      }
      router.push("/questions");
      return;
    }

    if (!hasManualFacts) {
      setErrorMsg(
        "Add at least one skill, company, school, or interest so we can match you with founders."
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
          matchResult ? { label: "View matches", href: "/dashboard" } : undefined
        }
      />

      <main className="relative flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-8 sm:py-12">
        {!showBuilder && (
          <aside
            aria-label="Resume format tip"
            className="w-full max-w-3xl mb-5 lg:mb-0 lg:w-72 lg:absolute lg:top-6 lg:right-8 bg-surface border border-border rounded-xl p-4 shadow-sm flex flex-col gap-1.5"
          >
            <span className="font-mono text-[10px] font-semibold uppercase tracking-[0.12em] text-secondary">
              Did you know?
            </span>
            <p className="font-body text-[12.5px] text-text-secondary leading-relaxed">
              Our resume parser delivers highest accuracy and productivity when your CV is built in{" "}
              <span className="font-semibold text-text-primary">LaTeX</span> format — clean
              sections, crisp typography, zero column scramble.
            </p>
          </aside>
        )}

        <div className="w-full max-w-3xl flex flex-col gap-7">
          {/* Heading */}
          <div className="flex flex-col gap-2 text-center max-w-xl mx-auto">
            <h1 className="font-headline text-[28px] sm:text-[34px] font-bold text-text-primary tracking-tight leading-tight">
              Share your background
            </h1>
            <p className="font-body text-[15px] sm:text-[16px] text-text-secondary leading-relaxed">
              Upload your PDF resume or enter your details manually to find founders with shared
              experience.
            </p>
          </div>

          {/* Chooser Mode: Two Square-Proportioned Cards */}
          {!showBuilder ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 w-full items-stretch">
              {/* Box 1: Upload CV */}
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
                className={`relative min-h-[280px] md:aspect-[1/0.94] bg-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral ${
                  mode === "cv"
                    ? "border-2 border-neutral shadow-sm"
                    : "border border-border hover:border-neutral/50"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                        mode === "cv"
                          ? "bg-neutral text-surface"
                          : "bg-surface-container text-text-primary"
                      }`}
                    >
                      <UploadFileIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-headline text-[19px] font-semibold text-text-primary">
                        Upload CV
                      </h2>
                      <p className="font-body text-[13px] text-text-secondary">
                        PDF resume, up to 10 MB
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                      mode === "cv"
                        ? "bg-neutral border-neutral text-surface"
                        : "border-border bg-surface-dim text-transparent"
                    }`}
                  >
                    <CheckIcon className="w-3 h-3" />
                  </span>
                </div>

                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(e) => validateAndSetFile(e.target.files?.[0] ?? null)}
                />

                {/* Real Dashed Dropzone Inside Card */}
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setMode("cv");
                    fileInputRef.current?.click();
                  }}
                  className={`mt-4 flex-1 rounded-xl border-2 border-dashed p-5 flex flex-col items-center justify-center text-center gap-2 transition-colors ${
                    isDragging
                      ? "border-secondary bg-secondary/5"
                      : cvFile
                      ? "border-success/40 bg-success/5"
                      : "border-border bg-surface-dim hover:border-neutral/50"
                  }`}
                >
                  {activeFileName && cvFile ? (
                    <>
                      <div className="flex items-center gap-2 text-text-primary font-medium text-[14px] max-w-full">
                        <FilePdfIcon className="w-4 h-4 text-secondary shrink-0" />
                        <span className="truncate max-w-[200px]">{activeFileName}</span>
                      </div>
                      {activeFileSize !== null && (
                        <span className="font-mono text-[12px] text-text-muted tabular-nums">
                          {formatFileSize(activeFileSize)} · Ready
                        </span>
                      )}
                      <div className="flex items-center gap-3 pt-1 text-[12px]">
                        <span className="text-text-secondary underline underline-offset-2 hover:text-text-primary">
                          Replace file
                        </span>
                        <span className="text-border">·</span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setCvFile(null);
                          }}
                          className="text-text-muted hover:text-error cursor-pointer"
                        >
                          Remove
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="font-body text-[14px] font-medium text-text-primary">
                        {needsFileReattach
                          ? `Re-select ${activeFileName}`
                          : "Drop your PDF here, or browse"}
                      </span>
                      <span className="font-body text-[12px] text-text-muted">
                        We extract your skills, companies, and education automatically
                      </span>
                    </>
                  )}
                </div>
              </div>

              {/* Box 2: Build Profile */}
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  setMode("manual");
                  setShowBuilder(true);
                  setErrorMsg(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    setMode("manual");
                    setShowBuilder(true);
                    setErrorMsg(null);
                  }
                }}
                className={`relative min-h-[280px] md:aspect-[1/0.94] bg-surface rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-neutral ${
                  mode === "manual"
                    ? "border-2 border-neutral shadow-sm"
                    : "border border-border hover:border-neutral/50"
                }`}
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-xl flex items-center justify-center transition-colors ${
                        mode === "manual"
                          ? "bg-neutral text-surface"
                          : "bg-surface-container text-text-primary"
                      }`}
                    >
                      <EditNoteIcon className="w-5 h-5" />
                    </div>
                    <div>
                      <h2 className="font-headline text-[19px] font-semibold text-text-primary">
                        Build Profile
                      </h2>
                      <p className="font-body text-[13px] text-text-secondary">
                        No resume handy? Type it in
                      </p>
                    </div>
                  </div>

                  <span
                    className={`w-5 h-5 rounded-full flex items-center justify-center border transition-colors shrink-0 ${
                      mode === "manual"
                        ? "bg-neutral border-neutral text-surface"
                        : "border-border bg-surface-dim text-transparent"
                    }`}
                  >
                    <CheckIcon className="w-3 h-3" />
                  </span>
                </div>

                <div className="mt-4 flex-1 rounded-xl bg-surface-dim border border-border p-5 flex flex-col justify-between gap-4">
                  <p className="font-body text-[14px] text-text-secondary leading-relaxed">
                    Add your skills, past companies, school, and topics you care about in a quick
                    form.
                  </p>

                  <div className="flex items-center justify-between gap-2 pt-2 border-t border-border-subtle">
                    <span className="font-body text-[12px] text-text-muted">
                      {hasManualFacts
                        ? `${totalManualFacts} items saved`
                        : "Takes about 2 minutes"}
                    </span>
                    <span className="inline-flex items-center gap-1 font-body text-[13px] font-semibold text-text-primary">
                      <span>{hasManualFacts ? "Edit details" : "Open form"}</span>
                      <ArrowForwardIcon className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            /* In-place Manual Profile Builder (No Scroll Trap) */
            <section
              aria-label="Profile Builder"
              className="w-full bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col gap-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-border">
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() => setShowBuilder(false)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-border bg-surface-dim hover:border-neutral font-body text-[12px] font-medium text-text-secondary hover:text-text-primary transition-colors cursor-pointer"
                  >
                    <ArrowBackIcon className="w-3.5 h-3.5" />
                    <span>Upload CV instead</span>
                  </button>
                  <span className="font-body text-[12px] text-text-muted">
                    {totalManualFacts === 0
                      ? "Add at least 1 item below"
                      : `${totalManualFacts} ${totalManualFacts === 1 ? "item" : "items"} added`}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={handleFillSample}
                  className="font-body text-[13px] font-medium text-secondary hover:underline underline-offset-4 cursor-pointer"
                >
                  Fill with sample profile
                </button>
              </div>

              <div className="flex flex-col gap-1.5">
                <label
                  htmlFor="full-name"
                  className="font-body text-[14px] font-medium text-text-primary"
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
                  className="w-full bg-surface border border-border rounded-lg px-4 py-2.5 font-body text-[14px] text-text-primary placeholder:text-text-muted focus:outline-none focus:border-neutral transition-colors"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <TagInput
                  id="skills-input"
                  label="Skills & tools"
                  placeholder="e.g. Python, FastAPI, Figma"
                  values={manualProfile.skills}
                  onChange={(skills) => setManualProfile((prev) => ({ ...prev, skills }))}
                  suggestions={["Python", "FastAPI", "TypeScript", "Payments", "Developer Tools"]}
                />

                <TagInput
                  id="companies-input"
                  label="Companies & roles"
                  placeholder="e.g. Intern at Razorpay"
                  values={manualProfile.companies}
                  onChange={(companies) => setManualProfile((prev) => ({ ...prev, companies }))}
                  suggestions={["Razorpay", "Early-stage Startup"]}
                />

                <TagInput
                  id="education-input"
                  label="Education"
                  placeholder="e.g. B.Tech CSE, IIT Delhi"
                  values={manualProfile.education}
                  onChange={(education) => setManualProfile((prev) => ({ ...prev, education }))}
                  suggestions={["IIT Bombay", "IIT Delhi", "BITS Pilani"]}
                />

                <TagInput
                  id="interests-input"
                  label="Industries & interests"
                  placeholder="e.g. Fintech, B2B SaaS"
                  values={manualProfile.interests}
                  onChange={(interests) => setManualProfile((prev) => ({ ...prev, interests }))}
                  suggestions={["Fintech", "Devtools", "Edtech", "B2B SaaS", "Financial Literacy"]}
                />
              </div>
            </section>
          )}

          {errorMsg && (
            <div
              role="alert"
              className="w-full flex items-center gap-2.5 px-4 py-3 rounded-lg border border-error/30 bg-error/5 text-error font-body text-[14px]"
            >
              <AlertIcon className="w-4 h-4 shrink-0" />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Footer Actions */}
          <div className="w-full flex flex-col-reverse sm:flex-row items-center justify-between gap-4 pt-4 border-t border-border">
            <div className="flex items-center gap-4">
              {matchResult ? (
                <Link
                  href="/dashboard"
                  className="font-body text-[14px] text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
                >
                  <ArrowBackIcon className="w-4 h-4" />
                  <span>Back to matches</span>
                </Link>
              ) : (
                <Link
                  href="/"
                  className="font-body text-[14px] text-text-secondary hover:text-text-primary flex items-center gap-1.5 transition-colors"
                >
                  <ArrowBackIcon className="w-4 h-4" />
                  <span>Back to home</span>
                </Link>
              )}

              {!showBuilder && (
                <button
                  type="button"
                  onClick={handleFillSample}
                  className="font-body text-[13px] text-text-muted hover:text-text-primary transition-colors cursor-pointer"
                >
                  Try with sample profile
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={handleContinue}
              className="w-full sm:w-auto justify-center bg-neutral text-surface hover:opacity-90 rounded-full py-3 px-7 font-body text-[14px] font-medium transition-opacity flex items-center gap-2 cursor-pointer"
            >
              <span>Continue</span>
              <ArrowForwardIcon className="w-4 h-4" />
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
