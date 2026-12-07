"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowForwardIcon,
  BriefcaseIcon,
  BuildingIcon,
  FilePdfIcon,
  GraduationCapIcon,
  MailIcon,
  ProofrMark,
  TargetIcon,
} from "@/components/Icons";
import { useProofr } from "@/context/ProofrContext";
import { DEMO_MATCH_RESPONSE } from "@/lib/demoData";

const WORKFLOW_STEPS = [
  {
    num: "01",
    label: "Extract",
    title: "Structured resume facts",
    body: "Upload a PDF CV or fill out a short profile. Proofr extracts education, past companies, skills, and focus areas into clean fields.",
  },
  {
    num: "02",
    label: "Score & Rank",
    title: "Fact overlap + semantic match",
    body: "Exact skill and company overlaps combine with SentenceTransformer embeddings so relevant founders surface with verifiable reasons.",
  },
  {
    num: "03",
    label: "Draft & Track",
    title: "Grounded outreach, logged",
    body: "Draft a concise email from real shared ground, open it in Gmail or your mail app, and track every reply in one ledger.",
  },
] as const;

const FOUNDATION_PILLARS = [
  {
    id: "extract",
    title: "Structured Fact Extraction",
    description:
      "Drop a PDF CV or fill out a short profile. Proofr reads your education, past companies, skills, and focus areas into clean items.",
    previewHeader: "Extracted from resume",
    previewCode: "FACTS · 01",
    previewItems: [
      { label: "Skills", value: "Python, FastAPI, Developer Tools" },
      { label: "Companies", value: "Razorpay · Early-stage Engineering" },
      { label: "Education", value: "B.Tech CSE · IIT Delhi" },
      { label: "Interests", value: "Fintech, B2B SaaS" },
    ],
  },
  {
    id: "hybrid",
    title: "Direct + Semantic Matching",
    description:
      "Exact skill and company overlaps combine with semantic similarity so relevant founders show up even when titles differ.",
    previewHeader: "Ranking breakdown",
    previewCode: "SCORE · 02",
    previewItems: [
      { label: "Formula", value: "75% fact overlap · 25% semantic" },
      { label: "Shared skills", value: "Python, Developer Tools" },
      { label: "Domain fit", value: "Developer Tools" },
      { label: "Sector", value: "devtools" },
    ],
  },
  {
    id: "ledger",
    title: "Clear Reasons for Every Match",
    description:
      "Hover over any founder on your dashboard to see why they match before opening their profile and writing an email.",
    previewHeader: "Why Vikram Mehta matches",
    previewCode: "PROOF · 03",
    previewItems: [
      { label: "Evidence 01", value: "Shared skill: python" },
      { label: "Evidence 02", value: "Shared skill: developer tools" },
      { label: "Evidence 03", value: "Background: Razorpay engineering" },
      { label: "Action", value: "Open dossier & draft email" },
    ],
  },
] as const;

const STUDIO_PILLARS = [
  {
    id: "evidence",
    title: "Open With Real Common Ground",
    description:
      "Every email opens with the specific skill, company, or topic you actually share with that founder.",
    toneLabel: "WARM",
    draftText:
      "Hi Vikram — noticed our overlap around Python and developer tools while looking into Compilelane. Given your engineering work at Razorpay, I'd love to compare notes.",
  },
  {
    id: "calibration",
    title: "Switch Tone in One Click",
    description:
      "Move between Concise, Warm, or Technical drafts depending on who you are writing to.",
    toneLabel: "TECHNICAL",
    draftText:
      "Hi Vikram — been following Compilelane's developer stack. Most of my hands-on work is in Python, FastAPI, and payments infra. Would love to swap notes this week.",
  },
  {
    id: "grounded",
    title: "Facts You Can Stand Behind",
    description:
      "Drafts only pull from your real background and the founder's profile—no made-up claims.",
    toneLabel: "CONCISE",
    draftText:
      "Hi Vikram — saw our shared focus in developer tools and Python. Really like what you're building at Compilelane. Open to a quick 15-minute intro chat?",
  },
  {
    id: "launch",
    title: "Send From Your Own Inbox",
    description:
      "Copy the draft or open it straight in Gmail or your mail app with the recipient, subject, and body filled in.",
    toneLabel: "READY TO SEND",
    draftText:
      "To: vikram@compilelane.io · Subject: Quick question re: Compilelane. Ready for Gmail, Mail app, or copy.",
  },
] as const;

type UseCaseCategory = "All" | "Engineers" | "Designers" | "Operators" | "Founders";

const USE_CASES: Array<{
  num: string;
  title: string;
  description: string;
  category: Exclude<UseCaseCategory, "All">;
  tag: string;
}> = [
  {
    num: "01",
    title: "Software Engineers",
    description:
      "Reach technical founders building in your exact stack, infra domain, or prior company network.",
    category: "Engineers",
    tag: "Python · FastAPI · Devtools",
  },
  {
    num: "02",
    title: "Product & Design",
    description:
      "Find product-focused teams and SaaS founders looking for strong systems and UI execution.",
    category: "Designers",
    tag: "Design Systems · B2B SaaS",
  },
  {
    num: "03",
    title: "Operators & Career Switchers",
    description:
      "Connect with early-stage fintech, logistics, and edtech founders who need hands-on execution.",
    category: "Operators",
    tag: "Fintech · Supply Chain",
  },
  {
    num: "04",
    title: "Founders & Recent Grads",
    description:
      "Spot shared universities, past companies, and interests before sending a thoughtful first note.",
    category: "Founders",
    tag: "Alumni · Shared Interests",
  },
];

const MARQUEE_ITEMS = [
  "Compilelane",
  "RupeeStack",
  "High Finance Residency",
  "Dhaara Logistics",
  "Developer Tools",
  "Fintech",
  "Edtech",
  "Logistics",
];

export function LandingClient() {
  const router = useRouter();
  const { matchResult, setMatchResult, user, authChecked } = useProofr();

  const [activeFoundation, setActiveFoundation] = useState(0);
  const [activeStudio, setActiveStudio] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<UseCaseCategory>("All");

  const currentFoundation = FOUNDATION_PILLARS[activeFoundation];
  const currentStudio = STUDIO_PILLARS[activeStudio];

  const visibleUseCases =
    selectedCategory === "All"
      ? USE_CASES
      : USE_CASES.filter((item) => item.category === selectedCategory);

  const handleOpenDemoDashboard = () => {
    setMatchResult(DEMO_MATCH_RESPONSE, true);
    router.push("/dashboard");
  };

  return (
    <div className="min-h-screen bg-surface-dim text-text-primary antialiased overflow-x-hidden selection:bg-neutral selection:text-surface">
      {/* 1. Sticky Editorial Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-surface-dim/95 backdrop-blur-sm">
        <div className="max-w-[1280px] mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-4">
          <div className="flex items-center gap-7">
            <Link href="/" className="flex items-center gap-2.5 shrink-0">
              <div className="w-8 h-8 rounded-lg bg-neutral text-surface flex items-center justify-center">
                <ProofrMark className="w-4 h-4" />
              </div>
              <span className="font-sans text-[16px] font-bold text-text-primary tracking-tight">
                Proofr
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
              <a
                href="#how-it-works"
                className="font-body text-[13px] font-medium text-text-secondary hover:text-text-primary transition-colors"
              >
                How it works
              </a>
              <a
                href="#outreach"
                className="font-body text-[13px] font-medium text-text-secondary hover:text-text-primary transition-colors"
              >
                Outreach
              </a>
              <a
                href="#use-cases"
                className="font-body text-[13px] font-medium text-text-secondary hover:text-text-primary transition-colors"
              >
                Who it&apos;s for
              </a>
              {matchResult && (
                <Link
                  href="/dashboard"
                  prefetch={false}
                  className="font-body text-[13px] font-semibold text-secondary hover:underline"
                >
                  Shortlist
                </Link>
              )}
            </nav>
          </div>

          <div className="flex items-center gap-2 sm:gap-3 shrink-0">
            {authChecked && user ? (
              <Link
                href="/dashboard"
                prefetch={false}
                className="px-3.5 py-2 rounded-lg border border-border bg-surface hover:border-neutral font-body text-[13px] font-medium text-text-primary transition-colors"
              >
                Dashboard
              </Link>
            ) : (
              <>
                <Link
                  href="/login"
                  prefetch={false}
                  className="px-3 py-2 font-body text-[13px] font-medium text-text-secondary hover:text-text-primary transition-colors"
                >
                  Sign in
                </Link>
                <Link
                  href="/signup"
                  prefetch={false}
                  className="hidden sm:inline-flex px-3.5 py-2 rounded-lg border border-border bg-surface hover:border-neutral font-body text-[13px] font-medium text-text-primary transition-colors"
                >
                  Sign up
                </Link>
              </>
            )}

            <Link
              href="/onboarding"
              className="px-4 py-2 rounded-lg bg-neutral text-surface hover:opacity-90 font-body text-[13px] font-semibold inline-flex items-center gap-1.5 transition-opacity"
            >
              <span>Get started</span>
              <ArrowForwardIcon className="w-3.5 h-3.5" />
            </Link>
          </div>
        </div>
      </header>

      <main>
        {/* 2. Hero Section */}
        <section className="pt-16 sm:pt-24 pb-16 sm:pb-24 px-4 sm:px-8 max-w-[1280px] mx-auto">
          <div className="max-w-3xl mx-auto text-center mb-12 sm:mb-16">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-text-muted mb-5">
              CV-to-Founder Matching &amp; Outreach
            </p>

            <h1 className="font-display text-[42px] sm:text-[62px] lg:text-[74px] leading-[1.04] tracking-[-0.025em] font-normal text-text-primary mb-6 text-balance">
              Meet the founders your work already proves.
            </h1>

            <p className="font-body text-[16px] sm:text-[18px] text-text-secondary max-w-xl mx-auto mb-9 leading-relaxed">
              Upload a PDF CV or build a short profile. Proofr shows which startup founders share
              your skills and background, then drafts an email from real common ground.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 w-full sm:w-auto">
              <Link
                href="/onboarding"
                className="w-full sm:w-auto justify-center bg-neutral text-surface hover:opacity-90 rounded-lg px-6 py-3 font-body text-[14px] font-semibold transition-opacity inline-flex items-center gap-2"
              >
                <span>Upload CV or Build Profile</span>
                <ArrowForwardIcon className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleOpenDemoDashboard}
                className="w-full sm:w-auto justify-center bg-surface border border-border hover:border-neutral text-text-primary rounded-lg px-6 py-3 font-body text-[14px] font-medium transition-colors cursor-pointer"
              >
                View Sample Matches
              </button>
            </div>
          </div>

          {/* Editorial Dossier Preview */}
          <div className="w-full rounded-2xl bg-surface border border-border shadow-sm overflow-hidden">
            <div className="px-5 sm:px-6 py-3 border-b border-border bg-surface-container/60 flex items-center justify-between text-[12px]">
              <span className="font-mono text-text-secondary">DOSSIER PREVIEW · #01</span>
              <span className="font-mono text-text-muted">75% Fact Overlap + 25% Semantic</span>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 divide-y lg:divide-y-0 lg:divide-x divide-border">
              {/* Left: Extracted Resume Facts */}
              <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-4">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                      <FilePdfIcon className="w-4 h-4 text-text-primary" />
                      <span>Candidate Resume</span>
                    </span>
                    <span className="font-mono text-[11px] text-text-muted">16-char ID</span>
                  </div>

                  <div className="p-4 rounded-xl bg-surface-dim border border-border flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <span className="font-body text-[14px] font-semibold text-text-primary">
                        harsh-singh.pdf
                      </span>
                      <span className="font-mono text-[11px] text-text-muted">Parsed</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {["Python", "FastAPI", "Developer Tools", "Fintech"].map((chip) => (
                        <span
                          key={chip}
                          className="px-2.5 py-1 rounded-md bg-surface border border-border font-body text-[12px] text-text-primary"
                        >
                          {chip}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[12px] text-text-secondary pt-3 border-t border-border-subtle">
                  <span>4 skills · 1 company · 1 degree</span>
                  <span className="font-mono text-text-primary">Top 10</span>
                </div>
              </div>

              {/* Right: Matched Founder Dossier */}
              <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                <div className="flex flex-col gap-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <div className="w-11 h-11 rounded-xl bg-neutral text-surface flex items-center justify-center font-mono font-semibold text-sm shrink-0">
                        VM
                      </div>
                      <div>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-sans text-[18px] font-bold text-text-primary">
                            Vikram Mehta
                          </span>
                          <span className="px-2 py-0.5 rounded bg-surface-container border border-border font-mono text-[11px] text-text-secondary">
                            devtools
                          </span>
                        </div>
                        <span className="font-body text-[13px] text-text-secondary">
                          Co-founder · Compilelane · compilelane.io
                        </span>
                      </div>
                    </div>

                    <span className="font-mono text-[12px] font-semibold text-text-primary bg-surface-container px-2.5 py-1 rounded-md border border-border shrink-0">
                      Rank #01
                    </span>
                  </div>

                  <div className="rounded-xl bg-surface-dim border border-border p-4 flex flex-col gap-2.5">
                    <span className="font-mono text-[11px] uppercase tracking-wider text-text-muted">
                      Verifiable overlap
                    </span>
                    <div className="flex flex-col gap-2 text-[13px] text-text-primary">
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-[11px] text-text-muted">01</span>
                        <span>Shared skill: python &amp; developer tools</span>
                      </div>
                      <div className="flex items-baseline gap-2.5">
                        <span className="font-mono text-[11px] text-text-muted">02</span>
                        <span>Shared company background: Razorpay engineering</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-border-subtle">
                  <span className="font-body text-[12px] text-text-secondary">
                    Grounded in extracted CV facts
                  </span>
                  <span className="inline-flex items-center gap-1.5 font-body text-[12px] font-semibold text-text-primary">
                    <MailIcon className="w-3.5 h-3.5 text-secondary" />
                    <span>Email draft ready</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Sector / Company Strip */}
        <section className="py-7 border-t border-b border-border bg-surface">
          <div className="marquee-container">
            <div className="animate-marquee flex gap-16 sm:gap-24 items-center text-text-muted">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="font-display text-[20px] sm:text-[22px] tracking-tight hover:text-text-primary transition-colors cursor-default whitespace-nowrap"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 4. 3-Step Workflow Ledger */}
        <section className="py-16 sm:py-24 px-4 sm:px-8 max-w-[1280px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-3 bg-surface border border-border rounded-2xl divide-y md:divide-y-0 md:divide-x divide-border">
            {WORKFLOW_STEPS.map((step) => (
              <div key={step.num} className="p-6 sm:p-8 flex flex-col gap-3">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-[12px] text-text-muted">{step.num}</span>
                  <span className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                    {step.label}
                  </span>
                </div>
                <h2 className="font-sans text-[18px] font-bold text-text-primary tracking-tight">
                  {step.title}
                </h2>
                <p className="font-body text-[14px] text-text-secondary leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* 5. Editorial Manifesto */}
        <section className="py-16 sm:py-24 px-4 sm:px-8 max-w-[980px] mx-auto text-center border-t border-b border-border-subtle">
          <h2 className="font-display text-[30px] sm:text-[42px] lg:text-[48px] leading-[1.18] tracking-tight text-text-primary font-normal text-balance">
            Cold emails fail when they sound generic. Proofr turns your real skills, companies,
            and education into clear reasons for a founder to reply.
          </h2>
        </section>

        {/* 6. Interactive Split Feature 1 */}
        <section id="how-it-works" className="py-16 sm:py-24 px-4 sm:px-8 max-w-[1280px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="bg-surface-container rounded-2xl p-6 sm:p-10 min-h-[400px] sm:min-h-[460px] flex items-center justify-center border border-border">
              <div className="w-full max-w-md bg-surface rounded-xl border border-border p-6 shadow-sm">
                <div className="flex items-center justify-between mb-5 pb-3 border-b border-border-subtle">
                  <span className="font-sans font-semibold text-[14px] text-text-primary">
                    {currentFoundation.previewHeader}
                  </span>
                  <span className="font-mono text-[11px] text-text-muted">
                    {currentFoundation.previewCode}
                  </span>
                </div>

                <div className="space-y-2.5">
                  {currentFoundation.previewItems.map((row) => (
                    <div
                      key={row.label}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-3 rounded-lg bg-surface-dim border border-border-subtle"
                    >
                      <span className="font-mono text-[11px] uppercase tracking-wider text-text-secondary">
                        {row.label}
                      </span>
                      <span className="font-body text-[13px] font-medium text-text-primary">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center max-w-lg">
              <h3 className="font-display text-[30px] sm:text-[38px] leading-[1.15] mb-8 font-normal tracking-tight text-text-primary">
                Find the right founders faster.
              </h3>

              <div className="relative pl-6 border-l-2 border-border space-y-7">
                {FOUNDATION_PILLARS.map((pillar, idx) => {
                  const isActive = activeFoundation === idx;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      onClick={() => setActiveFoundation(idx)}
                      className={`relative block text-left w-full transition-opacity cursor-pointer ${
                        isActive ? "opacity-100" : "opacity-55 hover:opacity-90"
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute -left-[26px] top-0 bottom-0 w-[2px] bg-neutral"
                        />
                      )}
                      <h4 className="font-sans text-[18px] font-bold mb-1.5 text-text-primary">
                        {pillar.title}
                      </h4>
                      <p className="font-body text-[14px] text-text-secondary leading-relaxed">
                        {pillar.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Interactive Split Feature 2 */}
        <section id="outreach" className="py-16 sm:py-24 px-4 sm:px-8 max-w-[1280px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-16 items-center">
            <div className="flex flex-col justify-center max-w-lg order-2 lg:order-1">
              <h3 className="font-display text-[30px] sm:text-[38px] leading-[1.15] mb-8 font-normal tracking-tight text-text-primary">
                Write personalized emails in seconds.
              </h3>

              <div className="relative pl-6 border-l-2 border-border space-y-6">
                {STUDIO_PILLARS.map((pillar, idx) => {
                  const isActive = activeStudio === idx;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      onClick={() => setActiveStudio(idx)}
                      className={`relative block text-left w-full transition-opacity cursor-pointer ${
                        isActive ? "opacity-100" : "opacity-55 hover:opacity-90"
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute -left-[26px] top-0 bottom-0 w-[2px] bg-neutral"
                        />
                      )}
                      <h4 className="font-sans text-[17px] font-bold mb-1 text-text-primary">
                        {pillar.title}
                      </h4>
                      <p className="font-body text-[14px] text-text-secondary leading-relaxed">
                        {pillar.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-surface-container rounded-2xl p-6 sm:p-10 min-h-[380px] sm:min-h-[460px] flex items-center justify-center border border-border order-1 lg:order-2">
              <div className="w-full max-w-lg bg-surface rounded-xl border border-border p-6 sm:p-7 shadow-sm">
                <div className="flex items-center justify-between gap-3 mb-4 pb-3 border-b border-border-subtle">
                  <span className="font-mono text-[11px] font-semibold text-text-secondary tracking-wider uppercase">
                    Email Draft · {currentStudio.toneLabel}
                  </span>
                  <span className="font-mono text-[11px] text-text-muted">Qwen2.5-0.5B</span>
                </div>

                <div className="bg-surface-dim rounded-lg p-4 mb-4 border border-border-subtle">
                  <p className="font-body text-[14px] text-text-primary leading-relaxed">
                    {currentStudio.draftText}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-text-secondary">
                    Based on 2 shared facts
                  </span>
                  <div className="w-8 h-8 rounded-lg bg-neutral text-surface flex items-center justify-center">
                    <MailIcon className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Use Cases */}
        <section id="use-cases" className="py-16 sm:py-24 px-4 sm:px-8 max-w-[1280px] mx-auto">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted mb-2">
                Who uses Proofr
              </p>
              <h2 className="font-display text-[32px] sm:text-[42px] font-normal tracking-tight text-text-primary">
                Built for everyone reaching out.
              </h2>
            </div>

            <div className="flex flex-wrap gap-2">
              {(["All", "Engineers", "Designers", "Operators", "Founders"] as const).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-lg font-body text-[13px] font-medium transition-colors cursor-pointer ${
                    selectedCategory === cat
                      ? "bg-neutral text-surface"
                      : "bg-surface border border-border text-text-secondary hover:text-text-primary hover:border-neutral"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {visibleUseCases.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl bg-surface border border-border p-7 flex flex-col justify-between gap-8 hover:border-neutral transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="font-mono text-[12px] text-text-muted">{item.num}</span>
                    <span className="px-2.5 py-0.5 rounded bg-surface-container font-mono text-[11px] text-text-secondary">
                      {item.category}
                    </span>
                  </div>
                  <span className="font-mono text-[11px] text-text-muted">{item.tag}</span>
                </div>

                <div>
                  <h4 className="font-sans text-[20px] font-bold mb-2 text-text-primary">
                    {item.title}
                  </h4>
                  <p className="font-body text-[14px] text-text-secondary leading-relaxed">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 9. Quote */}
        <section className="py-16 sm:py-24 px-4 sm:px-8 max-w-[960px] mx-auto text-center border-t border-border-subtle">
          <h2 className="font-display italic text-[28px] sm:text-[40px] lg:text-[46px] leading-[1.2] tracking-tight text-text-primary mb-8 text-balance font-normal">
            &ldquo;Proofr replaces generic cold emails with clear proof of why two people should
            actually talk.&rdquo;
          </h2>
          <p className="font-mono text-[12px] text-text-muted uppercase tracking-wider">
            Vikram Mehta · Co-founder, Compilelane
          </p>
        </section>

        {/* 10. Final CTA */}
        <section className="py-16 sm:py-24 px-4 sm:px-8 border-t border-border-subtle">
          <div className="max-w-3xl mx-auto flex flex-col items-center text-center">
            <h2 className="font-display text-[36px] sm:text-[52px] font-normal text-text-primary tracking-tight leading-[1.08] mb-8 text-balance">
              Find the founders who match your background.
            </h2>
            <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
              <Link
                href="/onboarding"
                className="justify-center bg-neutral text-surface font-body rounded-lg hover:opacity-90 transition-opacity inline-flex items-center gap-2 px-6 py-3 text-[14px] font-semibold"
              >
                <span>Start matching</span>
                <ArrowForwardIcon className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleOpenDemoDashboard}
                className="justify-center bg-surface border border-border text-text-primary font-body rounded-lg hover:border-neutral transition-colors inline-flex items-center px-6 py-3 text-[14px] font-medium cursor-pointer"
              >
                View sample matches
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* 11. Editorial Dark Footer */}
      <footer className="bg-neutral text-white pt-14 sm:pt-20 pb-10 px-4 sm:px-8">
        <div className="max-w-[1280px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-14">
            <div className="flex flex-col gap-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-lg border border-white/20 flex items-center justify-center shrink-0 bg-neutral">
                  <ProofrMark className="w-4 h-4" />
                </div>
                <span className="font-sans text-[16px] font-bold text-white">Proofr</span>
              </div>
              <p className="font-body text-[13px] text-white/60 max-w-xs leading-relaxed">
                Find relevant startup founders from your CV, draft grounded outreach, and track
                replies.
              </p>
            </div>

            <div>
              <h4 className="font-mono text-white/80 mb-4 uppercase tracking-widest text-[11px]">
                Pages
              </h4>
              <ul className="flex flex-col gap-2.5 text-[13px]">
                <li>
                  <Link href="/onboarding" className="text-white/60 hover:text-white transition-colors">
                    Upload CV / Build Profile
                  </Link>
                </li>
                <li>
                  <Link href="/questions" className="text-white/60 hover:text-white transition-colors">
                    Preferences
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="text-white/60 hover:text-white transition-colors">
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link href="/tracks" className="text-white/60 hover:text-white transition-colors">
                    Tracks
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-mono text-white/80 mb-4 uppercase tracking-widest text-[11px]">
                What We Match
              </h4>
              <ul className="flex flex-col gap-2.5 text-[13px] text-white/60">
                <li className="flex items-center gap-2">
                  <TargetIcon className="w-4 h-4 text-white/70" />
                  <span>Skills &amp; tools</span>
                </li>
                <li className="flex items-center gap-2">
                  <BriefcaseIcon className="w-4 h-4 text-white/70" />
                  <span>Past companies</span>
                </li>
                <li className="flex items-center gap-2">
                  <GraduationCapIcon className="w-4 h-4 text-white/70" />
                  <span>Education &amp; alumni</span>
                </li>
                <li className="flex items-center gap-2">
                  <BuildingIcon className="w-4 h-4 text-white/70" />
                  <span>Industries &amp; interests</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-mono text-white/80 mb-4 uppercase tracking-widest text-[11px]">
                Account
              </h4>
              <div className="flex flex-col gap-2.5 text-[13px]">
                <Link href="/login" className="text-white/60 hover:text-white transition-colors">
                  Sign in
                </Link>
                <Link href="/signup" className="text-white/60 hover:text-white transition-colors">
                  Create account
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-[12px] text-white/45">
            <p>© 2026 Proofr.</p>
            <div className="flex gap-6">
              <a href="#how-it-works" className="hover:text-white transition-colors">
                How it works
              </a>
              <a href="#outreach" className="hover:text-white transition-colors">
                Outreach
              </a>
              <a href="#use-cases" className="hover:text-white transition-colors">
                Who it&apos;s for
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
