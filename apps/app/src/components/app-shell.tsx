"use client";

import { useEffect, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useStore } from "@/lib/store";
import { defaultAvatarFor } from "@/lib/avatars";
import { GoldenDecor } from "./golden-decor";
import { NotificationBell } from "./notification-bell";
import { ProfileModal } from "./profile-modal";
import { UserAvatar } from "./user-avatar";
import {
  ArrowLeftIcon,
  ChevronRightIcon,
  LogOutIcon,
  LogoIcon,
  MenuIcon,
  SettingsIcon,
} from "./icons";

interface NavItem {
  href: string;
  label: string;
  icon: string;
  exact?: boolean;
}

const STUDENT_LINKS: NavItem[] = [
  { href: "/student", label: "Dashboard", icon: "/sidebar/dashboard.png", exact: true },
  { href: "/student/new", label: "New print order", icon: "/sidebar/new-order.png" },
  { href: "/student/orders", label: "Order history", icon: "/sidebar/order-history.png" },
  { href: "/student/profile", label: "Profile", icon: "/sidebar/profile.png" },
  { href: "/student/settings", label: "Settings", icon: "/sidebar/settings.png" },
];

const VENDOR_LINKS: NavItem[] = [
  { href: "/vendor", label: "Dashboard", icon: "/sidebar/dashboard.png", exact: true },
  { href: "/vendor/orders", label: "Order history", icon: "/sidebar/order-history.png" },
  { href: "/vendor/profile", label: "Profile", icon: "/sidebar/profile.png" },
  { href: "/vendor/settings", label: "Settings", icon: "/sidebar/settings.png" },
];

interface SidebarProps {
  isStudent: boolean;
  initials: string;
  avatar: string;
  links: NavItem[];
  homePath: string;
  signedIn: boolean;
  pathname: string;
  collapsed: boolean;
  allowCollapse: boolean;
  onToggleCollapse: () => void;
  onOpenProfile: () => void;
  onNavigate: () => void;
  onLogout: () => void;
}

function SidebarContent({
  isStudent,
  initials,
  avatar,
  links,
  homePath,
  signedIn,
  pathname,
  collapsed,
  allowCollapse,
  onToggleCollapse,
  onOpenProfile,
  onNavigate,
  onLogout,
}: SidebarProps) {
  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  const collapseButton = (
    <button
      type="button"
      onClick={onToggleCollapse}
      aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
      className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/15 bg-white/5 text-primary shadow-xs transition hover:border-primary/40 hover:bg-white/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ChevronRightIcon
        className={`h-4 w-4 transition-transform duration-300 ${
          collapsed ? "" : "rotate-180"
        }`}
      />
    </button>
  );

  return (
    <aside
      className={`relative flex h-full flex-col border-r border-sidebar-border bg-sidebar text-sidebar-foreground transition-[width] duration-300 ease-out ${
        collapsed ? "w-[76px]" : "w-[264px]"
      }`}
    >
      <div
        className={`flex h-16 items-center ${
          collapsed ? "justify-center px-2" : "justify-between gap-2 px-5"
        }`}
      >
        <Link href={homePath} onClick={onNavigate} className="flex items-center gap-2.5">
          {collapsed ? (
            <span className="font-serif text-2xl font-semibold leading-none text-sidebar-foreground">
              Q
            </span>
          ) : (
            <span className="font-serif text-[1.65rem] font-semibold leading-none tracking-tight text-sidebar-foreground">
              PrintQ
            </span>
          )}
        </Link>
        {!collapsed && (
          <div className="flex items-center gap-1.5">
            <NotificationBell variant="sidebar" />
            {allowCollapse && collapseButton}
          </div>
        )}
      </div>

      {collapsed && allowCollapse && (
        <div className="flex items-center justify-center gap-1 pb-2">
          {collapseButton}
          <NotificationBell variant="sidebar" />
        </div>
      )}

      {!collapsed && (
        <div className="px-5">
          <span className="inline-flex items-center rounded-full border border-primary/35 bg-primary/10 px-3 py-1 text-[10px] font-bold uppercase tracking-[0.14em] text-primary">
            {isStudent ? "Student portal" : "Vendor console"}
          </span>
        </div>
      )}

      {/* Profile avatar at the top of the sidebar — opens profile modal */}
      <div className={`mt-4 flex ${collapsed ? "justify-center" : "px-5"}`}>
        <button
          type="button"
          onClick={onOpenProfile}
          aria-label="Edit profile"
          title="Edit profile"
          className="group relative rounded-full transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <UserAvatar
            src={avatar}
            alt="Your avatar"
            size="md"
            initials={initials}
            className="ring-2 ring-sidebar-border"
          />
          <span className="absolute -bottom-0.5 -right-0.5 grid h-4 w-4 place-items-center rounded-full border border-sidebar-border bg-card text-primary">
            <SettingsIcon className="h-2.5 w-2.5" />
          </span>
        </button>
      </div>

      <nav
        className={`mt-4 flex-1 space-y-1.5 overflow-y-auto pb-4 ${
          collapsed ? "px-2.5" : "px-3"
        }`}
      >
        {links.map((link) => {
          const active = isActive(link);
          return (
            <Link
              key={link.href}
              href={link.href}
              onClick={onNavigate}
              title={collapsed ? link.label : undefined}
              className={`group flex items-center rounded-xl text-sm font-medium transition ${
                collapsed ? "justify-center px-0 py-1.5" : "gap-3 px-2.5 py-2"
              } ${
                active
                  ? "bg-primary text-primary-foreground shadow-[0_8px_24px_-12px_rgba(0,166,214,0.85)]"
                  : "text-sidebar-foreground/85 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              }`}
            >
              <span
                className={`grid shrink-0 place-items-center rounded-lg transition ${
                  collapsed ? "h-10 w-10" : "h-9 w-9"
                } ${
                  active
                    ? "bg-card/95 shadow-xs ring-1 ring-white/25"
                    : "bg-white/10 ring-1 ring-white/10 group-hover:bg-white/15"
                }`}
              >
                <img
                  src={link.icon}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className={`${collapsed ? "h-6 w-6" : "h-5 w-5"} select-none object-contain`}
                />
              </span>
              {!collapsed && <span className="truncate">{link.label}</span>}
            </Link>
          );
        })}
      </nav>

      <div
        className={`space-y-1 border-t border-sidebar-border p-3 ${
          collapsed ? "flex flex-col items-center" : ""
        }`}
      >
        <Link
          href="/"
          onClick={onNavigate}
          title={collapsed ? "Back to website" : undefined}
          className={`flex items-center rounded-xl text-sm font-medium text-sidebar-foreground/85 transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground ${
            collapsed ? "justify-center px-0 py-3" : "gap-3 px-3 py-2.5"
          }`}
        >
          <ArrowLeftIcon className={`${collapsed ? "h-5 w-5" : "h-4 w-4"} text-primary`} />
          {!collapsed && <span>Back to website</span>}
        </Link>

        {signedIn ? (
          <button
            type="button"
            onClick={onLogout}
            title={collapsed ? "Log out" : undefined}
            className={`flex w-full items-center rounded-xl text-sm font-medium text-sidebar-foreground/75 transition hover:bg-destructive/10 hover:text-destructive ${
              collapsed ? "justify-center px-0 py-3" : "gap-3 px-3 py-2.5"
            }`}
          >
            <LogOutIcon className={collapsed ? "h-5 w-5" : "h-4 w-4"} />
            {!collapsed && <span>Log out</span>}
          </button>
        ) : (
          <Link
            href="/login"
            onClick={onNavigate}
            title={collapsed ? "Log in" : undefined}
            className={`flex items-center rounded-xl text-sm font-medium text-sidebar-foreground/75 transition hover:bg-sidebar-accent hover:text-sidebar-accent-foreground ${
              collapsed ? "justify-center px-0 py-3" : "gap-3 px-3 py-2.5"
            }`}
          >
            <LogOutIcon className={collapsed ? "h-5 w-5" : "h-4 w-4"} />
            {!collapsed && <span>Log in to switch account</span>}
          </Link>
        )}
      </div>
    </aside>
  );
}

export function AppShell({ children }: { children: ReactNode }) {
  const { hydrated, session, activeStudent, vendor, logout } = useStore();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  useEffect(() => {
    if (!hydrated) return;
    if (!session) {
      router.replace("/login");
      return;
    }
    if (pathname.startsWith("/vendor") && session.role !== "vendor") {
      router.replace("/student");
    } else if (pathname.startsWith("/student") && session.role !== "student") {
      router.replace("/vendor");
    }
  }, [hydrated, session, pathname, router]);

  if (!hydrated || !session) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
      </div>
    );
  }

  const pathIsVendor = pathname.startsWith("/vendor");
  if ((pathIsVendor && session.role !== "vendor") || (!pathIsVendor && session.role !== "student")) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
      </div>
    );
  }

  const isStudent = session.role === "student";
  const user = isStudent ? activeStudent : vendor;
  const avatar = user.avatar ?? defaultAvatarFor(isStudent);
  const links = isStudent ? STUDENT_LINKS : VENDOR_LINKS;
  const homePath = isStudent ? "/student" : "/vendor";

  const handleLogout = () => {
    void logout();
    router.push("/");
  };

  const sidebarProps: SidebarProps = {
    isStudent,
    initials: user.initials,
    avatar,
    links,
    homePath,
    signedIn: Boolean(session),
    pathname,
    collapsed,
    allowCollapse: true,
    onToggleCollapse: () => setCollapsed((value) => !value),
    onOpenProfile: () => setProfileOpen(true),
    onNavigate: () => setMobileOpen(false),
    onLogout: handleLogout,
  };

  const mobileSidebarProps: SidebarProps = {
    ...sidebarProps,
    collapsed: false,
    allowCollapse: false,
  };

  return (
    <div className="min-h-screen text-foreground">
      <div className="hidden md:fixed md:inset-y-0 md:left-0 md:z-40 md:block">
        <SidebarContent {...sidebarProps} />
      </div>

      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-border bg-card/95 px-4 backdrop-blur md:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          className="grid h-9 w-9 place-items-center rounded-lg border border-border bg-card text-muted-foreground transition hover:text-foreground"
        >
          <MenuIcon className="h-4 w-4" />
        </button>
        <Link href={homePath} className="flex items-center gap-2">
          <span className="font-serif text-xl font-semibold tracking-tight text-foreground">PrintQ</span>
        </Link>
        <div className="flex items-center gap-2">
          <NotificationBell />
          <button
            type="button"
            onClick={() => setProfileOpen(true)}
            aria-label="Edit profile"
            className="rounded-full transition hover:scale-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <UserAvatar src={avatar} alt="Your avatar" size="xs" initials={user.initials} />
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-foreground/40"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[264px] shadow-2xl">
            <SidebarContent {...mobileSidebarProps} />
          </div>
        </div>
      )}

      <main
        className={`relative min-h-screen overflow-x-clip transition-[padding] duration-300 ease-out ${
          collapsed ? "md:pl-[76px]" : "md:pl-[264px]"
        }`}
      >
        <GoldenDecor />
        <div className="relative z-10 mx-auto w-full max-w-6xl px-4 pb-24 pt-8 sm:px-6 lg:px-8">
          <div key={pathname} className="page-slide-enter">
            {children}
          </div>
        </div>
      </main>

      {profileOpen && (
        <ProfileModal isStudent={isStudent} onClose={() => setProfileOpen(false)} />
      )}
    </div>
  );
}
