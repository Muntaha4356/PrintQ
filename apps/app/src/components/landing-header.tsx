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
    void logout();
    setOpen(false);
    router.push("/");
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-white/10 bg-[#14151A]/70 backdrop-blur-md">
      <div className="mx-auto flex h-20 w-full max-w-[1440px] items-center justify-between gap-4 px-5 sm:px-8 lg:px-[4.5rem]">
        <Link
          href="/"
          onClick={handleHomeClick}
          className="shrink-0 font-serif text-[1.7rem] font-semibold leading-none tracking-tight text-[#F6F6F2] sm:text-[1.9rem]"
        >
          PrintQ
        </Link>

        <nav className="hidden items-center gap-9 text-sm font-medium text-[#F6F6F2]/75 lg:flex">
          <Link
            href="/"
            onClick={handleHomeClick}
            className="relative font-semibold text-primary after:absolute after:-bottom-2 after:left-0 after:h-[2px] after:w-full after:bg-primary"
          >
            Home
          </Link>
          <a href={howItWorksHref} className="transition hover:text-primary">
            How it Works
          </a>
          <a href={featuresHref} className="transition hover:text-primary">
            Features
          </a>
          <Link href="/vendor" className="transition hover:text-primary">
            For Vendors
          </Link>
          {session && (
            <Link href={roleHome} className="transition hover:text-primary">
              Dashboard
            </Link>
          )}
        </nav>

        <div className="hidden items-center gap-5 lg:flex">
          {session ? (
            <>
              <Link
                href={roleHome}
                title={displayName}
                className="flex items-center gap-2 text-sm font-semibold text-[#F6F6F2]"
              >
                <UserAvatar src={avatar} alt={displayName} size="sm" initials={initials} />
                <span className="hidden xl:inline">{displayName}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-11 items-center justify-center rounded-[2px] border border-primary px-6 text-xs font-bold uppercase tracking-[0.08em] text-primary transition hover:bg-white/10"
              >
                Log out
              </button>
            </>
          ) : (
            <>
              <Link
                href="/login"
                className="text-sm font-medium text-[#F6F6F2]/75 transition hover:text-primary"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="inline-flex h-11 items-center justify-center rounded-[2px] bg-primary px-6 text-xs font-bold uppercase tracking-[0.08em] text-primary-foreground transition hover:brightness-95"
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
          className="grid h-10 w-10 place-items-center rounded-[2px] border border-white/15 bg-white/5 text-[#F6F6F2] transition hover:bg-white/10 lg:hidden"
        >
          {open ? <XIcon className="h-5 w-5" /> : <MenuIcon className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation */}
      <div
        className={`overflow-hidden border-t border-white/10 bg-[#14151A]/95 backdrop-blur-md transition-all duration-300 ease-out lg:hidden ${
          open ? "max-h-[520px] opacity-100" : "max-h-0 border-transparent opacity-0"
        }`}
      >
        <nav className="mx-auto flex max-w-[1440px] flex-col gap-1 px-5 py-4 sm:px-8">
          <Link
            href="/"
            onClick={handleHomeClick}
            className="px-1 py-2.5 text-sm font-semibold text-primary"
          >
            Home
          </Link>
          <a
            href={howItWorksHref}
            onClick={() => setOpen(false)}
            className="px-1 py-2.5 text-sm font-medium text-[#F6F6F2]/75 transition hover:text-primary"
          >
            How it Works
          </a>
          <a
            href={featuresHref}
            onClick={() => setOpen(false)}
            className="px-1 py-2.5 text-sm font-medium text-[#F6F6F2]/75 transition hover:text-primary"
          >
            Features
          </a>
          <Link
            href="/vendor"
            onClick={() => setOpen(false)}
            className="px-1 py-2.5 text-sm font-medium text-[#F6F6F2]/75 transition hover:text-primary"
          >
            For Vendors
          </Link>
          {session && (
            <Link
              href={roleHome}
              onClick={() => setOpen(false)}
              className="px-1 py-2.5 text-sm font-medium text-[#F6F6F2]/75 transition hover:text-primary"
            >
              Dashboard
            </Link>
          )}

          <div className="mt-2 flex items-center gap-2 border-t border-white/10 pt-3">
            {session ? (
              <>
                <UserAvatar src={avatar} alt={displayName} size="sm" initials={initials} />
                <span className="mr-auto truncate text-sm font-medium text-[#F6F6F2]">
                  {displayName}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="rounded-[2px] border border-primary px-4 py-2 text-xs font-bold uppercase tracking-[0.08em] text-primary"
                >
                  Log out
                </button>
              </>
            ) : (
              <>
                <Link
                  href="/login"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-[2px] border border-primary px-4 py-2 text-center text-xs font-bold uppercase tracking-[0.08em] text-primary"
                >
                  Log in
                </Link>
                <Link
                  href="/signup"
                  onClick={() => setOpen(false)}
                  className="flex-1 rounded-[2px] bg-primary px-4 py-2 text-center text-xs font-bold uppercase tracking-[0.08em] text-primary-foreground"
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
