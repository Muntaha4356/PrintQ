"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { defaultAvatarFor } from "@/lib/avatars";
import { MenuIcon, XIcon } from "./icons";
import { UserAvatar } from "./user-avatar";

export function LandingHeader() {
  const { session, activeStudent, vendor, logout } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);

  const onHome = pathname === "/";
  const roleHome = session?.role === "vendor" ? "/vendor" : "/student";
  const initials = session
    ? session.role === "vendor"
      ? vendor.initials
      : activeStudent.initials
    : "";
  const avatar = session
    ? (session.role === "vendor" ? vendor.avatar : activeStudent.avatar) ??
      defaultAvatarFor(session.role !== "vendor")
    : "";
  const displayName = session
    ? session.role === "vendor"
      ? vendor.shopName
      : activeStudent.name
    : "";

  const howItWorksHref = onHome ? "#how-it-works" : "/#how-it-works";
  const featuresHref = onHome ? "#features" : "/#features";

  const handleHomeClick = () => {
    setOpen(false);
    if (onHome) window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleLogout = () => {
    logout();
    setOpen(false);
    router.push("/");
  };

  return (
    <header className="relative z-40">
      <div className="mx-auto flex w-full max-w-[1440px] items-center justify-between gap-3 px-4 py-4 sm:px-6 sm:py-5 lg:px-10 lg:py-6">
        <Link href="/" className="flex shrink-0 items-center" onClick={handleHomeClick}>
          <img
            src="/images/logo.png"
            alt="PrintQ"
            className="h-11 w-auto select-none sm:h-14"
          />
        </Link>

        <nav className="hidden items-center gap-7 text-[15px] font-medium text-foreground/85 lg:flex">
          <Link
            href="/"
            onClick={handleHomeClick}
            className="rounded-xl bg-secondary/70 px-4 py-2 text-foreground"
          >
            Home
          </Link>
          <a href={howItWorksHref} className="transition hover:text-primary">
            How it Works
          </a>
          <a href={featuresHref} className="transition hover:text-primary">
            Features
          </a>
          {session && (
            <Link href={roleHome} className="transition hover:text-primary">
              Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-2 sm:gap-3 lg:flex">
          <span className="h-8 w-px bg-border" />
          {session ? (
            <>
              <Link
                href={roleHome}
                title={displayName}
                className="flex items-center gap-2 text-sm font-semibold text-foreground"
              >
                <UserAvatar src={avatar} alt={displayName} size="sm" initials={initials} />
                <span className="hidden xl:inline">{displayName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-10 items-center justify-center rounded-lg border border-primary/50 bg-card/70 px-5 text-sm font-semibold text-foreground transition hover:bg-secondary/50"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="inline-flex h-10 items-center justify-center rounded-lg border border-primary/60 bg-card/70 px-5 text-sm font-semibold text-foreground transition hover:bg-secondary/50"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-10 items-center justify-center rounded-lg bg-primary px-5 text-sm font-semibold text-primary-foreground shadow-gold transition hover:brightness-105"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
          aria-label="Toggle navigation"
          aria-expanded={open}
          className="grid h-10 w-10 place-items-center rounded-lg border border-border bg-card text-foreground transition hover:bg-secondary/40 lg:hidden"
        >
          {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation */}
      <div
        className={`overflow-hidden border-t border-border/60 bg-card/95 backdrop-blur transition-all duration-300 ease-out lg:hidden ${
          open ? "max-h-[440px] opacity-100" : "max-h-0 border-transparent opacity-0"
        }`}
      >
        <nav className="mx-auto flex max-w-[1440px] flex-col gap-1 px-4 py-4 sm:px-6">
          <Link
            href="/"
            onClick={handleHomeClick}
            className="rounded-xl bg-secondary/70 px-4 py-2.5 text-sm font-semibold text-foreground"
          >
            Home
          </Link>
          <a
            href={howItWorksHref}
            onClick={() => setOpen(false)}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-foreground/85 transition hover:bg-secondary/40"
          >
            How it Works
          </a>
          <a
            href={featuresHref}
            onClick={() => setOpen(false)}
            className="rounded-xl px-4 py-2.5 text-sm font-medium text-foreground/85 transition hover:bg-secondary/40"
          >
            Features
          </a>
          {session && (
            <Link
              href={roleHome}
              onClick={() => setOpen(false)}
              className="rounded-xl px-4 py-2.5 text-sm font-medium text-foreground/85 transition hover:bg-secondary/40"
            >
              Dashboard
            </Link>
          )}

          <div className="mt-2 flex items-center gap-2 border-t border-border/70 pt-3">
            {session ? (
              <>
                <UserAvatar src={avatar} alt={displayName} size="sm" initials={initials} />
                <span className="mr-auto truncate text-sm font-medium text-foreground">
                  {displayName}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold text-foreground"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg border border-primary/60 bg-card px-4 py-2 text-center text-sm font-semibold text-foreground"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-lg bg-primary px-4 py-2 text-center text-sm font-semibold text-primary-foreground shadow-gold"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </nav>
      </div>
    </header>
  );
}
