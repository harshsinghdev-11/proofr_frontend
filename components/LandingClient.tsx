"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowForwardIcon,
  BriefcaseIcon,
  BuildingIcon,
  CheckCircleIcon,
  FilePdfIcon,
  GraduationCapIcon,
  MailIcon,
  ProofrMark,
  SparklesIcon,
  TargetIcon,
} from "@/components/Icons";
import { useProofr } from "@/context/ProofrContext";
import { DEMO_MATCH_RESPONSE } from "@/lib/demoData";

const FOUNDATION_PILLARS = [
  {
    id: "extract",
    title: "Structured Fact Extraction",
    description:
      "Drop a PDF CV or build your profile in two minutes. Proofr parses education, past companies, skills, and domain interests into clean signals.",
    previewHeader: "Extracted Profile Facts",
    previewItems: [
      { label: "Skills", value: "Python, FastAPI, Developer Tools", tone: "text-[#FF4B2B]" },
      { label: "Companies", value: "Razorpay · Early-stage Engineering", tone: "text-[#8A2387]" },
      { label: "Education", value: "B.Tech CSE · IIT / Tier-1 Tech", tone: "text-[#E94057]" },
      { label: "Interests", value: "Fintech Infrastructure, B2B SaaS", tone: "text-[#F27121]" },
    ],
  },
  {
    id: "hybrid",
    title: "Hybrid Fact + Semantic Ranking",
    description:
      "Exact token overlaps pair with dense semantic embeddings so adjacent experience and domain fluency surface even when phrasing differs.",
    previewHeader: "Match Telemetry · #01",
    previewItems: [
      { label: "Composite Score", value: "72% overall relevance", tone: "text-[#FF4B2B]" },
      { label: "Fact Overlap", value: "65% · 3 verified matches", tone: "text-[#1B1B1B]" },
      { label: "Semantic Match", value: "84% · Developer Tools", tone: "text-[#E94057]" },
      { label: "Sector Filter", value: "devtools · active preference", tone: "text-[#10b981]" },
    ],
  },
  {
    id: "ledger",
    title: "Cursor-Level Relevance Proof",
    description:
      "Hover any founder on your dashboard to inspect the exact evidence behind their rank before opening their full background dossier.",
    previewHeader: "Why Vikram Mehta is Relevant",
    previewItems: [
      { label: "Evidence 01", value: "Shared skill: python", tone: "text-[#FF4B2B]" },
      { label: "Evidence 02", value: "Shared skill: developer tools", tone: "text-[#1B1B1B]" },
      { label: "Evidence 03", value: "Background: Razorpay engineering stack", tone: "text-[#8A2387]" },
      { label: "Next Step", value: "Open dossier & send outreach ->", tone: "text-[#10b981]" },
    ],
  },
] as const;

const STUDIO_PILLARS = [
  {
    id: "evidence",
    title: "Evidence-First Drafts",
    description:
      "Every intro email opens with the real skill, company, or domain thread you share with that founder.",
    toneLabel: "WARM & EVIDENCE-LED",
    draftText:
      "Hi Vikram — noticed our overlap around Python and developer tools while exploring Compilelane. Given your engineering background at Razorpay, I'd love to compare notes on developer workflows.",
  },
  {
    id: "calibration",
    title: "Instant Tone Calibration",
    description:
      "Switch cleanly between Warm & Personal, Technical Peer, or Ultra Concise outreach in one click.",
    toneLabel: "TECHNICAL PEER",
    draftText:
      "Hi Vikram — been following Compilelane's devtools stack. My hands-on work spans Python, FastAPI, and payments infra. Would love to swap notes on your technical roadmap this week.",
  },
  {
    id: "grounded",
    title: "Zero Hallucinated Claims",
    description:
      "Drafts are assembled strictly from your matched profile facts and verified founder context.",
    toneLabel: "ULTRA CONCISE",
    draftText:
      "Hi Vikram — saw our overlap in developer tools and Python. Really admire what you're building at Compilelane. Open to a brief 15-minute intro chat?",
  },
  {
    id: "launch",
    title: "One-Click Copy or Mail Launch",
    description:
      "Copy the formatted draft or launch directly into your default mail client with subject and recipient pre-filled.",
    toneLabel: "READY TO SEND",
    draftText:
      "To: vikram@compilelane.io · Subject: Compilelane × Python & developer tools — quick note. Ready for mail client launch or clipboard copy.",
  },
] as const;

type UseCaseCategory = "All" | "Engineers" | "Designers" | "Operators" | "Founders";

const USE_CASES: Array<{
  title: string;
  description: string;
  category: Exclude<UseCaseCategory, "All">;
  tag: string;
  gradient: string;
}> = [
  {
    title: "Engineering Roles",
    description:
      "Match directly with technical founders building in your exact stack, infra domain, or prior company ecosystem.",
    category: "Engineers",
    tag: "Python · FastAPI · Devtools",
    gradient: "from-[#181818] via-[#272738] to-[#FF416C]/70",
  },
  {
    title: "Product & Design",
    description:
      "Surface design-led teams and SaaS founders looking for systems thinking and high-craft product builders.",
    category: "Designers",
    tag: "Design Systems · B2B SaaS",
    gradient: "from-[#0f172a] via-[#1e293b] to-[#FF4B2B]/70",
  },
  {
    title: "Founding Operators",
    description:
      "Find early-stage fintech, logistics, and edtech leaders where your operational background bridges a real gap.",
    category: "Operators",
    tag: "Fintech · Supply Chain",
    gradient: "from-[#1B1B1B] via-[#2c2538] to-[#8A2387]/70",
  },
  {
    title: "Co-founder & Advisor Discovery",
    description:
      "Compare shared alumni networks, domain interests, and complementary skills before sending a thoughtful first note.",
    category: "Founders",
    tag: "IIT · BITS · Alumni Overlap",
    gradient: "from-[#151515] via-[#222b38] to-[#E94057]/70",
  },
];

const MARQUEE_ITEMS = [
  "Compilelane",
  "RupeeStack",
  "High Finance Residency",
  "Dhaara Logistics",
  "Developer Tools",
  "Fintech Infrastructure",
  "Applied AI",
  "B2B SaaS",
];

export function LandingClient() {
  const router = useRouter();
  const { matchResult, setMatchResult } = useProofr();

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
    <div className="min-h-screen bg-[#FAF9F5] text-[#1B1B1B] antialiased overflow-x-hidden selection:bg-[#181818] selection:text-[#FAF9F5]">
      {/* 1. Floating Pill Nav */}
      <header className="fixed top-5 left-0 right-0 z-50 flex items-center justify-center px-4 pointer-events-none">
        <div className="pointer-events-auto w-full max-w-[720px] flex items-center justify-between bg-[#0f172a]/95 backdrop-blur-xl rounded-full px-2.5 py-2 shadow-xl border border-white/10 h-[56px]">
          <div className="flex items-center gap-6 pl-1.5">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-[34px] h-[34px] rounded-full border border-[#FAF9F5]/80 flex items-center justify-center shrink-0 bg-[#181818] text-[#FAF9F5] transition-transform group-hover:scale-105">
                <ProofrMark className="w-4 h-4" />
              </div>
              <span className="font-headline text-body-md font-bold text-[#FAF9F5] tracking-tight">
                Proofr
              </span>
            </Link>

            <nav className="hidden md:flex items-center gap-6" aria-label="Primary">
              <a
                href="#how-it-works"
                className="font-label text-[12px] font-semibold tracking-[0.04em] text-[#FAF9F5]/75 hover:text-[#FAF9F5] transition-colors"
              >
                Product
              </a>
              <a
                href="#outreach"
                className="font-label text-[12px] font-semibold tracking-[0.04em] text-[#FAF9F5]/75 hover:text-[#FAF9F5] transition-colors"
              >
                Outreach
              </a>
              <a
                href="#use-cases"
                className="font-label text-[12px] font-semibold tracking-[0.04em] text-[#FAF9F5]/75 hover:text-[#FAF9F5] transition-colors"
              >
                Use cases
              </a>
              {matchResult && (
                <Link
                  href="/dashboard"
                  className="font-label text-[12px] font-semibold tracking-[0.04em] text-[#FF416C] hover:text-[#FAF9F5] transition-colors"
                >
                  Dashboard
                </Link>
              )}
            </nav>
          </div>

          <Link
            href="/onboarding"
            className="border border-[#FAF9F5]/30 text-[#FAF9F5] font-label rounded-full hover:bg-[#FAF9F5] hover:text-[#181818] transition-all duration-200 shrink-0 flex items-center gap-1.5 px-4 text-[11px] h-[34px] font-semibold uppercase tracking-wider"
          >
            <span>Get started</span>
            <ArrowForwardIcon className="w-3.5 h-3.5" />
          </Link>
        </div>
      </header>

      <main>
        {/* 2. Hero Section */}
        <section className="pt-36 sm:pt-44 pb-20 sm:pb-28 px-4 sm:px-10 max-w-[1440px] mx-auto flex flex-col items-center text-center relative">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#F0EFEB] border border-[#D9D7D0] mb-6">
            <span className="w-2 h-2 rounded-full bg-gradient-to-r from-[#FF416C] to-[#FF4B2B]" />
            <span className="font-label text-[11px] font-semibold uppercase tracking-[0.06em] text-[#1B1B1B]">
              Evidence-Backed Founder Matching
            </span>
          </div>

          <h1 className="font-display text-[42px] sm:text-[64px] lg:text-[82px] leading-[1.05] tracking-[-0.04em] font-bold text-[#1B1B1B] max-w-4xl mb-6 text-balance">
            Meet the founders your work already proves.
          </h1>

          <p className="font-body-lg text-[16px] sm:text-[18px] text-[#6b6760] max-w-2xl mb-10 leading-relaxed">
            Upload your CV or build a structured profile in minutes. Proofr surfaces ranked
            startup founders with verifiable overlap evidence and personalized outreach.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3.5 mb-14 w-full sm:w-auto">
            <Link
              href="/onboarding"
              className="w-full sm:w-auto justify-center bg-[#181818] text-[#FAF9F5] hover:opacity-90 rounded-full px-7 py-3.5 font-label text-[12px] font-semibold uppercase tracking-[0.06em] transition-opacity flex items-center gap-2 shadow-lg"
            >
              <span>Upload CV or Build Profile</span>
              <ArrowForwardIcon className="w-4 h-4" />
            </Link>
            <button
              type="button"
              onClick={handleOpenDemoDashboard}
              className="w-full sm:w-auto justify-center bg-[#FFFDF8] border border-[#D9D7D0] hover:border-[#181818] text-[#1B1B1B] rounded-full px-7 py-3.5 font-label text-[12px] font-semibold uppercase tracking-[0.06em] transition-colors cursor-pointer"
            >
              Explore Sample Matches
            </button>
          </div>

          {/* Hero Showcase Stage (Self-contained gradient artwork + live product preview) */}
          <div className="w-full max-w-[1280px] rounded-[28px] sm:rounded-[40px] bg-[#151515] overflow-hidden shadow-2xl relative border border-[#D9D7D0]/60 min-h-[420px] sm:min-h-[540px] flex items-center justify-center p-6 sm:p-12">
            {/* Layered atmospheric mesh glow */}
            <div
              aria-hidden="true"
              className="absolute inset-0 pointer-events-none"
              style={{
                background:
                  "radial-gradient(circle at 18% 22%, rgba(255, 65, 108, 0.42), transparent 45%), radial-gradient(circle at 82% 76%, rgba(255, 75, 43, 0.36), transparent 48%), radial-gradient(circle at 52% 45%, rgba(224, 234, 252, 0.14), transparent 55%)",
              }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 opacity-[0.08] pointer-events-none"
              style={{
                backgroundImage:
                  "linear-gradient(to right, #ffffff 1px, transparent 1px), linear-gradient(to bottom, #ffffff 1px, transparent 1px)",
                backgroundSize: "48px 48px",
              }}
            />

            {/* Floating Live Match Dossier Preview */}
            <div className="relative z-10 w-full max-w-4xl grid grid-cols-1 lg:grid-cols-12 gap-5 items-center text-left">
              {/* Left: Input Card */}
              <div className="lg:col-span-5 bg-[#FFFDF8]/95 backdrop-blur-xl rounded-[24px] p-5 sm:p-6 shadow-2xl border border-white/60 flex flex-col gap-4">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-2 font-label text-[11px] font-bold uppercase tracking-wider text-[#1B1B1B]">
                    <FilePdfIcon className="w-4 h-4 text-[#FF416C]" />
                    <span>Candidate Signal</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#10b981]/15 text-[#10b981] font-mono text-[11px] font-semibold">
                    Parsed
                  </span>
                </div>

                <div className="p-3.5 rounded-xl bg-[#F4F3EF] border border-[#E9E8E4] flex flex-col gap-2">
                  <span className="font-body-md text-[13px] font-semibold text-[#1B1B1B]">
                    harsh-singh.pdf
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {["Python", "FastAPI", "Developer Tools", "Fintech"].map((chip) => (
                      <span
                        key={chip}
                        className="px-2.5 py-0.5 rounded-full bg-[#181818] text-[#FAF9F5] font-label text-[11px]"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex items-center justify-between text-[12px] text-[#6b6760] pt-1">
                  <span>Hybrid Fact + Semantic Engine</span>
                  <span className="font-mono font-semibold text-[#1B1B1B]">Top 10</span>
                </div>
              </div>

              {/* Right: Ranked Match & Hover Proof Card */}
              <div className="lg:col-span-7 bg-[#FFFDF8]/95 backdrop-blur-xl rounded-[24px] p-5 sm:p-6 shadow-2xl border border-white/60 flex flex-col gap-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-11 h-11 rounded-full bg-[#181818] text-[#FAF9F5] flex items-center justify-center font-headline font-bold text-sm shrink-0">
                      VM
                    </div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-h3 text-[18px] font-bold text-[#1B1B1B]">
                          Vikram Mehta
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#F0EFEB] border border-[#D9D7D0] text-[11px] font-medium text-[#1B1B1B]">
                          devtools
                        </span>
                      </div>
                      <span className="text-[13px] text-[#6b6760]">
                        Co-founder · Compilelane · compilelane.io
                      </span>
                    </div>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-gradient-to-r from-[#FF416C] to-[#FF4B2B] text-white font-mono text-[12px] font-bold tabular-nums shrink-0">
                    72% match
                  </span>
                </div>

                <div className="rounded-xl bg-[#0f172a] text-white p-4 flex flex-col gap-2.5">
                  <span className="font-label text-[11px] uppercase tracking-wider text-white/65">
                    Hover Proof · Why Vikram is relevant
                  </span>
                  <div className="flex flex-col gap-1.5 text-[13px]">
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF416C] shrink-0" />
                      <span>Shared skill: python &amp; developer tools</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#FF4B2B] shrink-0" />
                      <span>Company background: Razorpay engineering stack</span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-4 font-mono text-[12px] text-[#6b6760]">
                    <span>Fact: 65%</span>
                    <span>Semantic: 84%</span>
                  </div>
                  <span className="inline-flex items-center gap-1.5 font-label text-[12px] font-semibold text-[#1B1B1B]">
                    <MailIcon className="w-3.5 h-3.5 text-[#FF416C]" />
                    <span>Personalized Draft Ready</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 3. Trust / Sector Marquee Strip */}
        <section className="py-10 border-t border-b border-[#D9D7D0]/60 bg-[#FAF9F5]">
          <div className="marquee-container">
            <div className="animate-marquee flex gap-16 sm:gap-24 items-center text-[#8C8880]">
              {[...MARQUEE_ITEMS, ...MARQUEE_ITEMS].map((item, idx) => (
                <span
                  key={`${item}-${idx}`}
                  className="font-h3 text-[20px] sm:text-[24px] font-semibold tracking-tight hover:text-[#1B1B1B] transition-colors cursor-default whitespace-nowrap"
                >
                  {item}
                </span>
              ))}
            </div>
          </div>
        </section>

        {/* 4. Visual Intelligence Collage (Responsive) */}
        <section className="py-20 sm:py-28 px-4 sm:px-10 max-w-[1440px] mx-auto relative overflow-hidden">
          <div className="text-center mb-12 lg:mb-0 lg:absolute lg:inset-0 lg:flex lg:items-center lg:justify-center pointer-events-none">
            <h2 className="font-display text-[48px] sm:text-[84px] lg:text-[116px] font-bold text-[#1B1B1B] tracking-tighter leading-[0.92]">
              Founder
              <br />
              Intelligence
            </h2>
          </div>

          <div className="relative z-10 grid grid-cols-1 md:grid-cols-2 lg:block lg:min-h-[760px] gap-5">
            {/* Card 1: Top-left */}
            <div className="lg:absolute lg:left-[4%] lg:top-[8%] lg:w-[320px] rounded-[28px] overflow-hidden bg-gradient-to-br from-[#181818] to-[#2e2438] text-white p-5 shadow-2xl border border-white/20 flex flex-col justify-between min-h-[220px]">
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-[11px] font-semibold uppercase tracking-wider">
                  CV Extraction
                </span>
                <SparklesIcon className="w-4 h-4 text-[#FF416C]" />
              </div>
              <div className="bg-white/15 backdrop-blur-xl border border-white/20 rounded-2xl p-4 mt-8">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-label text-[11px] font-bold uppercase tracking-wider">
                    Matching Pipeline
                  </span>
                  <span className="font-mono text-[11px] font-bold">100%</span>
                </div>
                <div className="w-full bg-black/30 rounded-full h-1.5">
                  <div className="bg-gradient-to-r from-[#FF416C] to-[#FF4B2B] w-full h-1.5 rounded-full" />
                </div>
              </div>
            </div>

            {/* Card 2: Top-right */}
            <div className="lg:absolute lg:right-[6%] lg:top-[10%] lg:w-[290px] rounded-[28px] bg-[#FFFDF8] border border-[#D9D7D0] p-6 shadow-xl flex flex-col justify-between min-h-[220px]">
              <div className="flex items-center justify-between mb-4">
                <span className="font-label text-[12px] font-semibold text-[#1B1B1B]">
                  Semantic Engine
                </span>
                <div className="w-10 h-6 bg-[#181818] rounded-full relative flex items-center justify-end p-1">
                  <div className="w-4 h-4 bg-white rounded-full" />
                </div>
              </div>
              <div className="flex items-center gap-3 mt-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-[#FF416C] to-[#FF4B2B] flex items-center justify-center text-white shadow-md shrink-0">
                  <TargetIcon className="w-5 h-5" />
                </div>
                <div>
                  <div className="font-label text-[13px] font-bold text-[#1B1B1B]">
                    Fact + Vector Match
                  </div>
                  <div className="text-[12px] text-[#8C8880]">Active across 4 buckets</div>
                </div>
              </div>
            </div>

            {/* Card 3: Bottom-left */}
            <div className="lg:absolute lg:left-[8%] lg:bottom-[8%] lg:w-[340px] rounded-[28px] bg-[#F0EFEB] border border-[#D9D7D0] p-6 shadow-xl flex flex-col gap-3">
              <div className="inline-flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-full border border-[#D9D7D0] w-fit">
                <span className="w-2 h-2 rounded-full bg-[#10b981]" />
                <span className="font-label text-[10px] font-bold uppercase tracking-wider text-[#1B1B1B]">
                  Sector Filter Ready
                </span>
              </div>
              <p className="font-body-md text-[14px] text-[#1B1B1B] font-medium leading-relaxed">
                Narrow matches by sector, target companies, or top-K match depth before running
                ranking.
              </p>
            </div>

            {/* Card 4: Bottom-right */}
            <div className="lg:absolute lg:right-[8%] lg:bottom-[10%] lg:w-[330px] rounded-[24px] bg-[#FFFDF8] border border-[#D9D7D0] p-4 shadow-xl flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-gradient-to-tr from-[#FF416C] to-[#FF4B2B] text-white flex items-center justify-center font-headline font-bold text-sm shrink-0">
                HS
              </div>
              <div className="min-w-0">
                <div className="font-label text-[12px] font-bold text-[#1B1B1B]">
                  Harsh Singh · Candidate
                </div>
                <div className="text-[13px] text-[#6b6760] truncate">
                  &ldquo;Hovering shows exact overlap before I email!&rdquo;
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 5. Manifesto */}
        <section className="py-24 sm:py-36 px-4 sm:px-10 max-w-[1440px] mx-auto relative flex flex-col items-center text-center">
          <div
            aria-hidden="true"
            className="absolute top-6 right-[8%] w-[280px] sm:w-[380px] h-[280px] sm:h-[380px] opacity-15 pointer-events-none"
          >
            <svg className="w-full h-full" fill="none" stroke="url(#manifesto-grad)" strokeWidth="0.6" viewBox="0 0 100 100">
              <defs>
                <linearGradient id="manifesto-grad" x1="0%" x2="100%" y1="0%" y2="100%">
                  <stop offset="0%" stopColor="#FF416C" />
                  <stop offset="100%" stopColor="#FF4B2B" />
                </linearGradient>
              </defs>
              <circle cx="50" cy="50" r="48" />
              <ellipse cx="50" cy="50" rx="24" ry="48" />
              <ellipse cx="50" cy="50" rx="48" ry="24" />
              <line x1="2" x2="98" y1="50" y2="50" />
              <line x1="50" x2="50" y1="2" y2="98" />
            </svg>
          </div>

          <h2 className="font-display text-[30px] sm:text-[44px] lg:text-[50px] leading-[1.15] text-balance tracking-tight text-[#1B1B1B] relative z-10 max-w-[960px] font-light">
            Cold outreach fails when it sounds generic. Proofr turns your real skills, companies,
            and education into verifiable founder relevance.
          </h2>
        </section>

        {/* 6. Interactive Split Feature 1: Foundation */}
        <section id="how-it-works" className="py-16 sm:py-24 px-4 sm:px-10 max-w-[1440px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="bg-gradient-to-br from-[#F4F3EF] to-[#E9E8E4] rounded-[32px] sm:rounded-[40px] p-6 sm:p-10 min-h-[440px] sm:min-h-[540px] flex items-center justify-center relative overflow-hidden border border-[#D9D7D0]/50 shadow-sm">
              <div className="w-full max-w-md bg-[#FFFDF8] rounded-2xl shadow-xl border border-[#D9D7D0]/60 p-6">
                <div className="flex items-center justify-between mb-6 pb-3 border-b border-[#E9E8E4]">
                  <span className="font-label font-bold text-[13px] text-[#1B1B1B]">
                    {currentFoundation.previewHeader}
                  </span>
                  <span className="w-2.5 h-2.5 rounded-full bg-gradient-to-r from-[#FF416C] to-[#FF4B2B]" />
                </div>

                <div className="space-y-3">
                  {currentFoundation.previewItems.map((row) => (
                    <div
                      key={row.label}
                      className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 p-3.5 rounded-xl bg-[#FAF9F5] border border-[#E9E8E4]"
                    >
                      <span className={`font-label text-[12px] font-bold ${row.tone}`}>
                        {row.label}
                      </span>
                      <span className="font-body-md text-[13px] font-medium text-[#1B1B1B]">
                        {row.value}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="flex flex-col justify-center max-w-lg">
              <h3 className="font-display text-[28px] sm:text-[36px] mb-10 font-bold tracking-tight text-[#1B1B1B]">
                The intelligent foundation for founder discovery.
              </h3>

              <div className="relative pl-7 border-l-[3px] border-[#D9D7D0] space-y-8">
                {FOUNDATION_PILLARS.map((pillar, idx) => {
                  const isActive = activeFoundation === idx;
                  return (
                    <button
                      key={pillar.id}
                      type="button"
                      onClick={() => setActiveFoundation(idx)}
                      className={`relative block text-left w-full transition-opacity cursor-pointer ${
                        isActive ? "opacity-100" : "opacity-50 hover:opacity-90"
                      }`}
                    >
                      {isActive && (
                        <span
                          aria-hidden="true"
                          className="absolute -left-[31px] top-0 bottom-0 w-[3px] bg-gradient-to-b from-[#FF416C] to-[#FF4B2B]"
                        />
                      )}
                      <h4 className="font-h3 text-[20px] font-bold mb-2 text-[#1B1B1B]">
                        {pillar.title}
                      </h4>
                      <p className="font-body-md text-[15px] text-[#6b6760] leading-relaxed">
                        {pillar.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </section>

        {/* 7. Interactive Split Feature 2: Outreach Studio */}
        <section id="outreach" className="py-16 sm:py-24 px-4 sm:px-10 max-w-[1440px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-20 items-center">
            <div className="flex flex-col justify-center max-w-lg order-2 lg:order-1">
              <h3 className="font-display text-[28px] sm:text-[36px] mb-10 font-bold tracking-tight text-[#1B1B1B]">
                Craft personalized outreach in seconds.
              </h3>

              <div className="relative pl-7 border-l-[3px] border-[#D9D7D0] space-y-7">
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
                          className="absolute -left-[31px] top-0 bottom-0 w-[3px] bg-gradient-to-b from-[#FF416C] to-[#FF4B2B]"
                        />
                      )}
                      <h4 className="font-h3 text-[19px] font-bold mb-1.5 text-[#1B1B1B]">
                        {pillar.title}
                      </h4>
                      <p className="font-body-md text-[15px] text-[#6b6760] leading-relaxed">
                        {pillar.description}
                      </p>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-gradient-to-tr from-[#E0EAFC] to-[#CFDEF3] rounded-[32px] sm:rounded-[40px] p-6 sm:p-10 min-h-[420px] sm:min-h-[540px] flex items-center justify-center relative overflow-hidden border border-[#D9D7D0]/50 shadow-inner order-1 lg:order-2">
              <div className="w-full max-w-lg bg-white/85 backdrop-blur-xl rounded-3xl shadow-2xl p-6 sm:p-8 border border-white/60">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <div className="flex items-center gap-2.5">
                    <div className="w-7 h-7 rounded-full border border-[#181818] flex items-center justify-center bg-[#181818] text-white shrink-0">
                      <ProofrMark className="w-3.5 h-3.5" />
                    </div>
                    <span className="font-label text-[11px] font-bold text-[#6b6760] tracking-wider uppercase">
                      Proofr Outreach · {currentStudio.toneLabel}
                    </span>
                  </div>
                </div>

                <div className="bg-white/80 rounded-2xl p-5 mb-5 border border-[#D9D7D0]/60 shadow-sm">
                  <p className="font-body-md text-[15px] text-[#1B1B1B] leading-relaxed">
                    {currentStudio.draftText}
                  </p>
                </div>

                <div className="flex items-center justify-between">
                  <span className="font-mono text-[11px] text-[#6b6760]">
                    Grounded in 2 shared facts
                  </span>
                  <div className="w-9 h-9 rounded-full bg-gradient-to-r from-[#FF416C] to-[#FF4B2B] flex items-center justify-center shadow-md text-white">
                    <MailIcon className="w-4 h-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 8. Use Cases with Interactive Category Filter */}
        <section id="use-cases" className="py-20 sm:py-28 px-4 sm:px-10 max-w-[1440px] mx-auto flex flex-col items-center">
          <h2 className="font-display text-[32px] sm:text-[42px] mb-8 font-bold tracking-tight text-center text-[#1B1B1B]">
            Built for every builder.
          </h2>

          <div className="flex flex-wrap justify-center gap-2.5 mb-12">
            {(["All", "Engineers", "Designers", "Operators", "Founders"] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-5 py-2 rounded-full font-label text-[13px] transition-all cursor-pointer ${
                  selectedCategory === cat
                    ? "bg-[#181818] text-[#FAF9F5] shadow-md"
                    : "bg-[#FFFDF8] border border-[#D9D7D0] text-[#1B1B1B] hover:border-[#181818]"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 w-full">
            {visibleUseCases.map((item) => (
              <div
                key={item.title}
                className={`relative min-h-[290px] sm:min-h-[340px] rounded-[28px] sm:rounded-[32px] p-7 sm:p-8 flex flex-col justify-between overflow-hidden shadow-sm border border-[#D9D7D0]/30 bg-gradient-to-br ${item.gradient} group`}
              >
                <div className="flex items-center justify-between relative z-10">
                  <span className="px-3 py-1 rounded-full bg-white/15 backdrop-blur-md text-white font-label text-[11px] font-semibold uppercase tracking-wider">
                    {item.category}
                  </span>
                  <span className="font-mono text-[11px] text-white/75">{item.tag}</span>
                </div>

                <div className="relative z-10 mt-12">
                  <h4 className="font-h3 text-[22px] font-bold mb-2 text-white">{item.title}</h4>
                  <p className="font-body-md text-[15px] text-white/80 leading-relaxed max-w-md">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* 9. Testimonial */}
        <section className="py-20 sm:py-28 px-4 sm:px-10 max-w-[1100px] mx-auto flex flex-col items-center text-center">
          <h2 className="font-display text-[28px] sm:text-[42px] lg:text-[52px] leading-[1.15] tracking-tight text-[#1B1B1B] mb-12 text-balance font-normal">
            &ldquo;Proofr replaces spray-and-pray outreach with clear proof of why two builders
            should actually talk.&rdquo;
          </h2>
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-full bg-[#181818] text-[#FAF9F5] flex items-center justify-center font-headline font-bold text-sm shadow-md">
              VM
            </div>
            <div className="text-left">
              <p className="font-label text-sm font-bold text-[#1B1B1B]">Vikram Mehta</p>
              <p className="font-label text-xs text-[#8C8880]">Co-founder, Compilelane</p>
            </div>
          </div>
        </section>

        {/* 10. Final CTA */}
        <section className="py-20 sm:py-28 px-4 sm:px-10">
          <div className="max-w-4xl mx-auto flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-[#181818] text-[#FAF9F5] flex items-center justify-center mb-8 shadow-md">
              <ProofrMark className="w-6 h-6" />
            </div>
            <h2 className="font-display text-[38px] sm:text-[56px] lg:text-[72px] font-bold text-[#1B1B1B] tracking-tighter leading-[1.05] mb-10 text-balance">
              Find the founders who share your edge
            </h2>
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto">
              <Link
                href="/onboarding"
                className="justify-center bg-[#181818] text-white font-label rounded-full hover:opacity-90 transition-opacity flex items-center gap-2 px-7 text-[11px] h-[44px] font-bold uppercase tracking-wider"
              >
                <span>Start Matching</span>
                <ArrowForwardIcon className="w-4 h-4" />
              </Link>
              <button
                type="button"
                onClick={handleOpenDemoDashboard}
                className="justify-center bg-transparent border border-[#1B1B1B]/30 text-[#1B1B1B] font-label rounded-full hover:bg-[#1B1B1B] hover:text-white transition-all flex items-center px-7 text-[11px] h-[44px] font-bold uppercase tracking-wider cursor-pointer"
              >
                Preview Sample Dashboard
              </button>
            </div>
          </div>
        </section>
      </main>

      {/* 11. Rounded Dark Footer */}
      <footer className="bg-[#151515] text-white pt-16 sm:pt-24 pb-12 px-4 sm:px-10 rounded-t-[40px] sm:rounded-t-[64px] relative z-20">
        <div className="max-w-[1440px] mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12 mb-16">
            {/* Brand Column */}
            <div className="flex flex-col gap-6">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-full border border-white/20 flex items-center justify-center shrink-0 bg-[#181818]">
                  <ProofrMark className="w-5 h-5" />
                </div>
                <span className="font-headline text-title-lg text-white">Proofr</span>
              </div>
              <p className="font-body-md text-[14px] text-white/55 max-w-xs leading-relaxed">
                Precision founder discovery &amp; evidence-backed outreach for modern builders.
              </p>
              <div className="flex items-center gap-3 text-white/60 text-[12px]">
                <CheckCircleIcon className="w-4 h-4 text-[#10b981]" />
                <span>API Contract v1 Ready</span>
              </div>
            </div>

            {/* Workflow Columns */}
            <div>
              <h4 className="font-label text-white mb-5 uppercase tracking-widest text-[11px]">
                Workflow
              </h4>
              <ul className="flex flex-col gap-3 text-[14px]">
                <li>
                  <Link href="/onboarding" className="text-white/60 hover:text-white transition-colors">
                    Upload CV / Build Profile
                  </Link>
                </li>
                <li>
                  <Link href="/questions" className="text-white/60 hover:text-white transition-colors">
                    Preference Questions
                  </Link>
                </li>
                <li>
                  <Link href="/dashboard" className="text-white/60 hover:text-white transition-colors">
                    Related Profiles Dashboard
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-label text-white mb-5 uppercase tracking-widest text-[11px]">
                Matching Signals
              </h4>
              <ul className="flex flex-col gap-3 text-[14px] text-white/60">
                <li className="flex items-center gap-2">
                  <TargetIcon className="w-4 h-4 text-[#FF416C]" />
                  <span>Skills &amp; Domain Tokens</span>
                </li>
                <li className="flex items-center gap-2">
                  <BriefcaseIcon className="w-4 h-4 text-[#FF4B2B]" />
                  <span>Past Companies &amp; Roles</span>
                </li>
                <li className="flex items-center gap-2">
                  <GraduationCapIcon className="w-4 h-4 text-white/70" />
                  <span>Education &amp; Alumni</span>
                </li>
                <li className="flex items-center gap-2">
                  <BuildingIcon className="w-4 h-4 text-white/70" />
                  <span>Semantic Embeddings</span>
                </li>
              </ul>
            </div>

            <div>
              <h4 className="font-label text-white mb-5 uppercase tracking-widest text-[11px]">
                Quick Actions
              </h4>
              <div className="flex flex-col gap-3 items-start">
                <Link
                  href="/onboarding"
                  className="px-5 py-2.5 rounded-full bg-white text-[#151515] font-label text-[12px] font-semibold hover:opacity-90 transition-opacity"
                >
                  Start New Match
                </Link>
                <button
                  type="button"
                  onClick={handleOpenDemoDashboard}
                  className="px-5 py-2.5 rounded-full border border-white/20 text-white font-label text-[12px] font-semibold hover:bg-white/10 transition-colors cursor-pointer"
                >
                  Open Sample Dashboard
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-col sm:flex-row justify-between items-center gap-4 text-[12px] text-white/45">
            <p>© 2026 Proofr. Built for verifiable founder outreach.</p>
            <div className="flex gap-6">
              <a href="#how-it-works" className="hover:text-white transition-colors">
                How it works
              </a>
              <a href="#outreach" className="hover:text-white transition-colors">
                Outreach
              </a>
              <a href="#use-cases" className="hover:text-white transition-colors">
                Use cases
              </a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
