"use client";

import Link from "next/link";
import { ProofrMark } from "@/components/Icons";
import { useProofr } from "@/context/ProofrContext";

type OnboardingHeaderProps = {
  step: 1 | 2 | 3;
  rightAction?: {
    label: string;
    href?: string;
    onClick?: () => void;
  };
};

const STEPS = [
  { num: 1, label: "Profile" },
  { num: 2, label: "Preferences" },
  { num: 3, label: "Matches" },
] as const;

export function OnboardingHeader({ step, rightAction }: OnboardingHeaderProps) {
  const { user, authChecked } = useProofr();

  return (
    <header className="w-full px-4 sm:px-8 py-3.5 border-b border-border bg-surface/90 backdrop-blur-md sticky top-0 z-30">
      <div className="max-w-5xl mx-auto flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 group shrink-0">
          <div className="w-8 h-8 rounded-full bg-neutral text-surface flex items-center justify-center transition-transform group-hover:scale-105">
            <ProofrMark className="w-4 h-4" />
          </div>
          <span className="font-headline text-[18px] font-bold text-text-primary tracking-tight">
            Proofr
          </span>
        </Link>

        <nav aria-label="Setup steps" className="hidden sm:flex items-center gap-6">
          {STEPS.map((item) => {
            const isCurrent = item.num === step;
            const isDone = item.num < step;
            return (
              <div key={item.num} className="flex items-center gap-2">
                <span
                  className={`w-5 h-5 rounded-full text-[11px] font-mono font-semibold flex items-center justify-center ${
                    isCurrent
                      ? "bg-neutral text-surface"
                      : isDone
                      ? "bg-success/15 text-success"
                      : "bg-surface-container text-text-muted"
                  }`}
                >
                  {item.num}
                </span>
                <span
                  className={`font-body text-[13px] ${
                    isCurrent
                      ? "text-text-primary font-semibold"
                      : isDone
                      ? "text-text-secondary font-medium"
                      : "text-text-muted"
                  }`}
                >
                  {item.label}
                </span>
              </div>
            );
          })}
        </nav>

        <div className="sm:hidden font-mono text-[12px] text-text-secondary">
          Step {step} / 3
        </div>

        <div className="min-w-[80px] flex items-center justify-end gap-4 shrink-0">
          {user ? (
            <Link
              href="/dashboard"
              className="font-body text-[13px] font-medium text-text-secondary hover:text-text-primary transition-colors whitespace-nowrap"
            >
              Dashboard
            </Link>
          ) : authChecked ? (
            <Link
              href="/login"
              className="font-body text-[13px] font-medium text-text-secondary hover:text-text-primary transition-colors whitespace-nowrap"
            >
              Sign in
            </Link>
          ) : null}

          {rightAction ? (
            rightAction.href ? (
              <Link
                href={rightAction.href}
                className="font-body text-[13px] font-medium text-text-secondary hover:text-text-primary transition-colors whitespace-nowrap"
              >
                {rightAction.label}
              </Link>
            ) : (
              <button
                type="button"
                onClick={rightAction.onClick}
                className="font-body text-[13px] font-medium text-text-secondary hover:text-text-primary transition-colors cursor-pointer whitespace-nowrap"
              >
                {rightAction.label}
              </button>
            )
          ) : null}
        </div>
      </div>
    </header>
  );
}
