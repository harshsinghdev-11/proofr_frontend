"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  CloseIcon,
  LayoutDashboardIcon,
  LogOutIcon,
  MenuIcon,
  ProofrMark,
  SendIcon,
  UserIcon,
} from "@/components/Icons";
import { useProofr } from "@/context/ProofrContext";
import { getInitials } from "@/lib/formatters";

type AppShellProps = {
  children: React.ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const { user, authChecked, tracks, logout } = useProofr();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  const isDashboardActive =
    pathname === "/dashboard" || pathname.startsWith("/profiles/");
  const isTracksActive = pathname === "/tracks";
  const isProfileActive = pathname === "/profile";

  const handleLogout = async () => {
    if (loggingOut) return;
    setLoggingOut(true);
    try {
      await logout();
      setMobileOpen(false);
      window.location.assign(
        new URL("/login", window.location.origin).toString()
      );
    } catch {
      setLoggingOut(false);
    }
  };

  const navLinks = [
    {
      label: "Dashboard",
      href: "/dashboard",
      active: isDashboardActive,
      icon: LayoutDashboardIcon,
      badge: null as number | null,
    },
    {
      label: "Tracks",
      href: "/tracks",
      active: isTracksActive,
      icon: SendIcon,
      badge: tracks.length,
    },
    {
      label: "Profile",
      href: "/profile",
      active: isProfileActive,
      icon: UserIcon,
      badge: null as number | null,
    },
  ];

  const renderSidebarBody = () => (
    <div className="flex flex-col h-full justify-between px-4 py-5">
      <div className="flex flex-col gap-5">
        {/* Top Brand Header */}
        <div className="flex items-center justify-between px-1.5">
          <Link
            href="/"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 rounded-full bg-neutral text-surface flex items-center justify-center transition-transform group-hover:scale-105">
              <ProofrMark className="w-4 h-4" />
            </div>
            <span className="font-headline text-[18px] font-bold text-text-primary tracking-tight">
              Proofr
            </span>
          </Link>

          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            aria-label="Close navigation menu"
            className="lg:hidden p-1.5 rounded-lg text-text-secondary hover:text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
          >
            <CloseIcon className="w-4 h-4" />
          </button>
        </div>

        {/* User Chip */}
        {user ? (
          <Link
            href="/profile"
            onClick={() => setMobileOpen(false)}
            className="flex items-center gap-2.5 p-2.5 rounded-xl bg-surface-dim border border-border hover:border-neutral/40 transition-colors"
          >
            <div className="w-8 h-8 rounded-full bg-neutral text-surface flex items-center justify-center font-headline text-[12px] font-semibold shrink-0">
              {getInitials(user.fullName || user.email)}
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-body text-[13px] font-semibold text-text-primary truncate leading-tight">
                {user.fullName || "Proofr member"}
              </p>
              <p className="font-body text-[11px] text-text-muted truncate mt-0.5">
                {user.email}
              </p>
            </div>
          </Link>
        ) : authChecked ? (
          <div className="p-3 rounded-xl bg-surface-dim border border-border flex flex-col gap-2">
            <p className="font-body text-[12px] text-text-secondary leading-snug">
              Sign in to save matches and track sent emails.
            </p>
            <div className="flex items-center gap-2">
              <Link
                href="/login"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-3 py-1.5 rounded-full bg-neutral text-surface font-body text-[12px] font-medium hover:opacity-90 transition-opacity"
              >
                Sign in
              </Link>
              <Link
                href="/signup"
                onClick={() => setMobileOpen(false)}
                className="flex-1 text-center px-3 py-1.5 rounded-full border border-border bg-surface text-text-primary font-body text-[12px] font-medium hover:bg-surface-container transition-colors"
              >
                Sign up
              </Link>
            </div>
          </div>
        ) : (
          <div className="h-[54px] rounded-xl bg-surface-container/60 animate-pulse" />
        )}

        {/* Navigation Links (Dashboard, Tracks, Profile) */}
        <nav aria-label="Workspace navigation" className="flex flex-col gap-1">
          {navLinks.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setMobileOpen(false)}
                className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-xl font-body text-[13.5px] font-medium transition-colors ${
                  item.active
                    ? "bg-neutral text-surface shadow-xs"
                    : "text-text-secondary hover:text-text-primary hover:bg-surface-container"
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon
                    className={`w-4 h-4 shrink-0 ${
                      item.active ? "text-surface" : "text-text-secondary"
                    }`}
                  />
                  <span className="truncate">{item.label}</span>
                </span>

                {item.badge !== null && (
                  <span
                    className={`px-2 py-0.5 rounded-full font-mono text-[11px] tabular-nums ${
                      item.active
                        ? "bg-surface/15 text-surface"
                        : "bg-surface-container text-text-secondary border border-border"
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>

      {/* Bottom Action: Logout (4th item) */}
      <div className="pt-4 border-t border-border-subtle">
        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl font-body text-[13.5px] font-medium text-text-secondary hover:text-error hover:bg-error/5 transition-colors cursor-pointer disabled:opacity-50"
        >
          <LogOutIcon className="w-4 h-4 shrink-0" />
          <span>{loggingOut ? "Signing out..." : "Logout"}</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-surface-dim text-text-primary">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:flex lg:flex-col w-60 shrink-0 border-r border-border bg-surface sticky top-0 h-screen">
        {renderSidebarBody()}
      </aside>

      {/* Mobile Top Bar */}
      <header className="lg:hidden sticky top-0 z-30 h-14 px-4 border-b border-border bg-surface/95 backdrop-blur-md flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileOpen(true)}
            aria-label="Open navigation menu"
            className="p-2 -ml-2 rounded-lg text-text-primary hover:bg-surface-container transition-colors cursor-pointer"
          >
            <MenuIcon className="w-5 h-5" />
          </button>

          <Link href="/" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-full bg-neutral text-surface flex items-center justify-center">
              <ProofrMark className="w-3.5 h-3.5" />
            </div>
            <span className="font-headline text-[17px] font-bold tracking-tight">
              Proofr
            </span>
          </Link>
        </div>

        <Link
          href="/tracks"
          className="px-2.5 py-1 rounded-full border border-border bg-surface-dim font-body text-[12px] font-medium text-text-secondary hover:text-text-primary inline-flex items-center gap-1.5"
        >
          <SendIcon className="w-3 h-3" />
          <span className="font-mono tabular-nums">{tracks.length}</span>
        </Link>
      </header>

      {/* Mobile Slide-Over Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-neutral/40 backdrop-blur-[2px]"
            onClick={() => setMobileOpen(false)}
            aria-hidden="true"
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full bg-surface border-r border-border shadow-xl">
            {renderSidebarBody()}
          </aside>
        </div>
      )}

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">{children}</div>
    </div>
  );
}
