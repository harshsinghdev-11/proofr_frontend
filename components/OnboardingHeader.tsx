"use client";

import Link from "next/link";
import { ProofrMark } from "@/components/Icons";

type OnboardingHeaderProps = {
  step: 1 | 2 | 3;
  rightAction?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
};

export function OnboardingHeader({ step, rightAction }: OnboardingHeaderProps) {
  const widthClass = step === 1 ? "w-1/3" : step === 2 ? "w-2/3" : "w-full";

  return (
    <header className="w-full px-4 sm:px-6 py-4 border-b border-border bg-surface sticky top-0 z-30">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-9 h-9 rounded-full bg-neutral text-surface flex items-center justify-center transition-transform group-hover:scale-105">
            <ProofrMark className="w-5 h-5" />
          </div>
          <span className="font-headline text-title-lg text-text-primary tracking-tight">
            Proofr
          </span>
        </Link>

        <div className="flex items-center gap-3 sm:gap-4">
          <span className="font-body text-label-sm text-text-secondary tabular-nums whitespace-nowrap">
            Step {step} of 3
          </span>
          <div className="w-20 sm:w-32 h-1.5 bg-surface-container rounded-full overflow-hidden">
            <div
              className={`${widthClass} h-full bg-gradient-to-r from-secondary to-accent rounded-full transition-all duration-300`}
            />
          </div>
        </div>

        <div className="min-w-[80px] flex justify-end shrink-0">
          {rightAction ? (
            rightAction.href ? (
              <Link
                href={rightAction.href}
                className="font-body text-body-sm font-medium text-text-secondary hover:text-text-primary transition-colors whitespace-nowrap"
              >
                {rightAction.label}
              </Link>
            ) : (
              <button
                type="button"
                onClick={rightAction.onClick}
                className="font-body text-body-sm font-medium text-text-secondary hover:text-text-primary transition-colors cursor-pointer whitespace-nowrap"
              >
                {rightAction.label}
              </button>
            )
          ) : (
            <span className="font-mono text-label-sm text-text-muted">Match v1</span>
          )}
        </div>
      </div>
    </header>
  );
}
