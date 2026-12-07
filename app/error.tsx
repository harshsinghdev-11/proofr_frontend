"use client";

import React from "react";
import Link from "next/link";
import { AlertIcon, ArrowBackIcon, ProofrMark } from "@/components/Icons";

export default function AppError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="min-h-screen flex flex-col bg-surface-dim text-text-primary">
      <header className="w-full px-4 sm:px-8 py-4 border-b border-border bg-surface">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-neutral text-surface flex items-center justify-center">
              <ProofrMark className="w-4 h-4" />
            </div>
            <span className="font-sans text-[16px] font-bold">Proofr</span>
          </Link>
        </div>
      </header>

      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <div className="w-full max-w-lg bg-surface border border-border rounded-2xl p-6 sm:p-8 shadow-sm flex flex-col items-center text-center gap-5">
          <div className="w-12 h-12 rounded-full bg-error/10 border border-error/25 text-error flex items-center justify-center">
            <AlertIcon className="w-6 h-6" />
          </div>

          <div className="flex flex-col gap-2">
            <h1 className="font-display text-[26px] sm:text-[30px] font-normal text-text-primary tracking-tight">
              Today&apos;s free compute quota is tapped out
            </h1>
            <p className="font-body text-[14px] text-text-secondary leading-relaxed">
              This service runs on a free hosting plan, which means today&apos;s quota has
              officially been executed. Even bootstrapped software needs a breather — try again
              shortly or head back home.
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <Link
              href="/"
              className="px-4 py-2.5 rounded-lg border border-border bg-surface hover:border-neutral font-body text-[13px] font-medium text-text-primary inline-flex items-center gap-1.5 transition-colors"
            >
              <ArrowBackIcon className="w-4 h-4" />
              <span>Back to home</span>
            </Link>
            <button
              type="button"
              onClick={reset}
              className="px-5 py-2.5 rounded-lg bg-neutral text-surface hover:opacity-90 font-body text-[13px] font-semibold transition-opacity cursor-pointer"
            >
              Try again
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}
