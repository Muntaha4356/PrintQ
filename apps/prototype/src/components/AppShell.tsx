import { useState, type ComponentType } from "react";
import { Link, NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useStore } from "../lib/store";
import {
  ArrowLeftIcon,
  GridIcon,
  HistoryIcon,
  LogOutIcon,
  LogoIcon,
  MenuIcon,
  SettingsIcon,
  UploadIcon,
  UserIcon,
} from "./icons";

interface NavItem {
  to: string;
  label: string;
  icon: ComponentType<{ className?: string }>;
  end?: boolean;
}

const STUDENT_LINKS: NavItem[] = [
  { to: "/student", label: "Dashboard", icon: GridIcon, end: true },
  { to: "/student/new", label: "New print order", icon: UploadIcon },
  { to: "/student/orders", label: "Order history", icon: HistoryIcon },
  { to: "/student/profile", label: "Profile", icon: UserIcon },
  { to: "/student/settings", label: "Settings", icon: SettingsIcon },
];

const VENDOR_LINKS: NavItem[] = [
  { to: "/vendor", label: "Dashboard", icon: GridIcon, end: true },
  { to: "/vendor/orders", label: "Order history", icon: HistoryIcon },
  { to: "/vendor/profile", label: "Profile", icon: UserIcon },
  { to: "/vendor/settings", label: "Settings", icon: SettingsIcon },
];

interface SidebarProps {
  isStudent: boolean;
  name: string;
  email: string;
  initials: string;
  links: NavItem[];
  homePath: string;
  printerName?: string;
  signedIn: boolean;
  onNavigate: () => void;
  onLogout: () => void;
}

function SidebarContent({
  isStudent,
  name,
  email,
  initials,
  links,
  homePath,
  printerName,
  signedIn,
  onNavigate,
  onLogout,
}: SidebarProps) {
  return (
    <aside className="flex h-full w-64 flex-col bg-slate-900 text-white">
      <div className="flex h-16 items-center gap-2.5 px-5">
        <Link to={homePath} onClick={onNavigate} className="flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-slate-900">
            <LogoIcon className="h-5 w-5" />
          </span>
          <span className="text-lg font-semibold tracking-tight">PrintQ</span>
        </Link>
      </div>

      <div className="px-5">
        <span className="inline-flex rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-200">
          {isStudent ? "Student portal" : "Vendor console"}
        </span>
      </div>

      <div className="mx-3 mt-4 rounded-2xl bg-white/5 p-3 ring-1 ring-white/10">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-indigo-500 text-sm font-semibold text-white">
            {initials}
          </span>
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-white">{name}</p>
            <p className="truncate text-xs text-slate-400">{email}</p>
          </div>
        </div>
        {!isStudent && printerName && (
          <p className="mt-3 flex items-center gap-2 rounded-lg bg-white/5 px-2.5 py-2 text-[11px] text-slate-300">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-emerald-500" />
            </span>
            <span className="truncate">Printer: {printerName}</span>
          </p>
        )}
      </div>

      <nav className="mt-4 flex-1 space-y-1 overflow-y-auto px-3 pb-4">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            end={link.end}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition ${
                isActive
                  ? "bg-indigo-600 text-white shadow-sm"
                  : "text-slate-400 hover:bg-white/5 hover:text-white"
              }`
            }
          >
            <link.icon className="h-4 w-4 shrink-0" />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="space-y-1 border-t border-white/10 p-3">
        <Link
          to="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to website
        </Link>
        {signedIn ? (
          <button
            type="button"
            onClick={onLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-rose-500/10 hover:text-rose-300"
          >
            <LogOutIcon className="h-4 w-4" />
            Log out
          </button>
        ) : (
          <Link
            to="/login"
            onClick={onNavigate}
            className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-slate-400 transition hover:bg-white/5 hover:text-white"
          >
            <LogOutIcon className="h-4 w-4" />
            Log in to switch account
          </Link>
        )}
      </div>
    </aside>
  );
}

export default function AppShell() {
  const { session, activeStudent, vendor, logout } = useStore();
  const location = useLocation();
  const navigate = useNavigate();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isStudent = !location.pathname.startsWith("/vendor");
  const user = isStudent ? activeStudent : vendor;
  const displayName = isStudent ? activeStudent.name : vendor.shopName;
  const email = isStudent ? activeStudent.email : vendor.email;
  const links = isStudent ? STUDENT_LINKS : VENDOR_LINKS;
  const homePath = isStudent ? "/student" : "/vendor";

  const handleLogout = () => {
    logout();
    navigate("/", { replace: true });
  };

  const sidebarProps: SidebarProps = {
    isStudent,
    name: displayName,
    email,
    initials: user.initials,
    links,
    homePath,
    printerName: isStudent ? undefined : vendor.printerName,
    signedIn: Boolean(session),
    onNavigate: () => setMobileOpen(false),
    onLogout: handleLogout,
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="hidden md:fixed md:inset-y-0 md:left-0 md:z-40 md:block">
        <SidebarContent {...sidebarProps} />
      </div>

      <div className="sticky top-0 z-30 flex h-14 items-center justify-between border-b border-slate-200 bg-white px-4 md:hidden">
        <button
          type="button"
          onClick={() => setMobileOpen(true)}
          aria-label="Open navigation"
          className="grid h-9 w-9 place-items-center rounded-lg border border-slate-200 text-slate-600 transition hover:text-slate-900"
        >
          <MenuIcon className="h-4 w-4" />
        </button>
        <Link to={homePath} className="flex items-center gap-2">
          <span className="grid h-8 w-8 place-items-center rounded-lg bg-slate-900 text-white">
            <LogoIcon className="h-4 w-4" />
          </span>
          <span className="text-base font-semibold tracking-tight">PrintQ</span>
        </Link>
        <span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-500 text-xs font-semibold text-white">
          {user.initials}
        </span>
      </div>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <div
            className="absolute inset-0 bg-slate-900/60"
            onClick={() => setMobileOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-64 shadow-2xl">
            <SidebarContent {...sidebarProps} />
          </div>
        </div>
      )}

      <main className="md:pl-64">
        <div className="mx-auto w-full max-w-6xl px-4 py-8 sm:px-6 lg:px-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
