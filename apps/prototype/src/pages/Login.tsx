import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { AuthShell } from "../components/AuthShell";
import { AlertIcon } from "../components/icons";
import { useStore } from "../lib/store";
import type { Role, Student, Vendor } from "../lib/types";

const LABEL = "block text-xs font-semibold uppercase tracking-wide text-slate-500";
const INPUT =
  "mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

interface LoginLocationState {
  role?: Role;
  from?: string;
}

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { state, login } = useStore();
  const locationState = (location.state as LoginLocationState | null) ?? null;

  const [role, setRole] = useState<Role>(
    locationState?.role === "vendor" ? "vendor" : "student",
  );
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const demoVendor = state.vendors[0];

  const fillStudent = (student: Student) => {
    setRole("student");
    setEmail(student.email);
    setPassword("demo1234");
    setError(null);
  };

  const fillVendor = (vendorAccount: Vendor) => {
    setRole("vendor");
    setEmail(vendorAccount.email);
    setPassword("demo1234");
    setError(null);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 4) {
      setError("Password must be at least 4 characters. (Any password works in the demo.)");
      return;
    }

    const result = login(role, trimmedEmail);
    if (!result.ok) {
      setError(result.error);
      return;
    }

    const target = role === "student" ? "/student" : "/vendor";
    const from = locationState?.from;
    const redirectTo = from && from.startsWith(`/${role}`) ? from : target;
    navigate(redirectTo, { replace: true });
  };

  return (
    <AuthShell>
      <p className="text-sm font-medium text-indigo-600">Welcome back</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        Log in to PrintQ
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        Choose your role and sign in. This is a mock login – no real credentials are stored.
      </p>

      {locationState?.from && (
        <div className="mt-5 flex items-start gap-2 rounded-xl border border-indigo-200 bg-indigo-50 px-3.5 py-3 text-sm text-indigo-800">
          <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>
            Please sign in with a {locationState.role === "vendor" ? "vendor" : "student"} account to
            continue.
          </span>
        </div>
      )}

      <div className="mt-6 flex gap-1 rounded-xl bg-slate-100 p-1 text-sm font-medium">
        {(["student", "vendor"] as const).map((option) => (
          <button
            key={option}
            type="button"
            onClick={() => {
              setRole(option);
              setError(null);
            }}
            className={`flex-1 rounded-lg px-3 py-2 transition ${
              role === option
                ? "bg-white text-slate-900 shadow-sm"
                : "text-slate-500 hover:text-slate-800"
            }`}
          >
            {option === "student" ? "Student" : "Print shop vendor"}
          </button>
        ))}
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
        <div>
          <label className={LABEL} htmlFor="login-email">
            Email address
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={role === "student" ? "you@campus.edu.pk" : demoVendor?.email}
            className={INPUT}
          />
        </div>
        <div>
          <label className={LABEL} htmlFor="login-password">
            Password
          </label>
          <input
            id="login-password"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="••••••••"
            className={INPUT}
          />
        </div>

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm text-rose-700">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="submit"
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
        >
          {role === "student" ? "Log in as student" : "Log in as vendor"}
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Demo accounts</p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {state.students.map((student) => (
            <button
              key={student.id}
              type="button"
              onClick={() => fillStudent(student)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700"
            >
              {student.name}
            </button>
          ))}
          {state.vendors.map((vendorAccount) => (
            <button
              key={vendorAccount.id}
              type="button"
              onClick={() => fillVendor(vendorAccount)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 transition hover:border-indigo-300 hover:text-indigo-700"
            >
              {vendorAccount.shopName} (vendor)
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[11px] leading-relaxed text-slate-400">
          Click a demo account to fill the form, then press log in. Any password of 4+ characters
          works for the seeded accounts.
        </p>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">
        New to PrintQ?{" "}
        <Link
          to="/signup"
          className="font-medium text-indigo-600 underline-offset-4 hover:underline"
        >
          Create a student or vendor account
        </Link>
      </p>
    </AuthShell>
  );
}
