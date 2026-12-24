import { Link, NavLink, Outlet, useNavigate } from "react-router-dom";
import { useStore } from "../lib/store";
import { LogoIcon, LogOutIcon, ResetIcon } from "./icons";

function navClass(isActive: boolean): string {
  return `rounded-full px-3.5 py-1.5 transition ${
    isActive ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
  }`;
}

export default function Layout() {
  const { resetDemo, session, logout, activeStudent, vendor } = useStore();
  const navigate = useNavigate();

  const roleHome = session?.role === "vendor" ? "/vendor" : "/student";
  const displayName = session
    ? session.role === "vendor"
      ? vendor.shopName
      : activeStudent.name
    : "";
  const initials = session
    ? session.role === "vendor"
      ? vendor.initials
      : activeStudent.initials
    : "";

  const handleReset = () => {
    if (window.confirm("Reset prototype demo data? This restores the sample accounts and orders.")) {
      resetDemo();
      navigate("/");
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="flex min-h-screen flex-col bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/85 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-x-4 gap-y-2 px-4 py-3 sm:px-6">
          <Link to="/" className="flex items-center gap-2.5">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-slate-900 text-white">
              <LogoIcon className="h-5 w-5" />
            </span>
            <span className="text-lg font-semibold tracking-tight">PrintQ</span>
            <span className="hidden rounded-full bg-indigo-50 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-indigo-600 sm:inline">
              Prototype
            </span>
          </Link>

          <nav className="order-3 flex w-full items-center justify-center gap-1 rounded-full bg-slate-100 p-1 text-sm font-medium sm:order-none sm:w-auto">
            {session ? (
              <NavLink to={roleHome} className={({ isActive }) => navClass(isActive)}>
                {session.role === "vendor" ? "Vendor dashboard" : "Student dashboard"}
              </NavLink>
            ) : (
              <>
                <NavLink to="/student" className={({ isActive }) => navClass(isActive)}>
                  Student
                </NavLink>
                <NavLink to="/vendor" className={({ isActive }) => navClass(isActive)}>
                  Vendor
                </NavLink>
              </>
            )}
          </nav>

          <div className="flex items-center gap-2">
            {session ? (
              <>
                <Link
                  to={roleHome}
                  className="hidden items-center gap-2 sm:flex"
                  title={`Open ${session.role} dashboard`}
                >
                  <span className="grid h-8 w-8 place-items-center rounded-full bg-indigo-500 text-xs font-semibold text-white">
                    {initials}
                  </span>
                  <span className="max-w-32 truncate text-sm font-medium text-slate-700">
                    {displayName}
                  </span>
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
                >
                  <LogOutIcon className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Log out</span>
                </button>
              </>
            ) : (
              <>
                <NavLink
                  to="/login"
                  className={({ isActive }) =>
                    `rounded-lg px-2.5 py-2 text-sm font-medium transition ${
                      isActive
                        ? "text-slate-900 underline decoration-2 underline-offset-4"
                        : "text-slate-500 hover:text-slate-800"
                    }`
                  }
                >
                  Log in
                </NavLink>
                <Link
                  to="/signup"
                  className="rounded-lg bg-slate-900 px-3 py-2 text-sm font-medium text-white transition hover:bg-slate-700"
                >
                  Sign up
                </Link>
              </>
            )}
            <button
              type="button"
              onClick={handleReset}
              title="Reset demo data"
              className="flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
            >
              <ResetIcon className="h-3.5 w-3.5" />
              <span className="hidden lg:inline">Reset demo data</span>
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <Outlet />
      </main>

      <footer className="border-t border-slate-200 py-5">
        <p className="text-center text-xs text-slate-400">
          PrintQ prototype · mock payments · local demo data · no real transactions
        </p>
      </footer>
    </div>
  );
}
