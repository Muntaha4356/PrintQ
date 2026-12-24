import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "react-router-dom";
import { AuthShell } from "../components/AuthShell";
import { AlertIcon, CheckIcon } from "../components/icons";
import { useStore } from "../lib/store";
import type { Role } from "../lib/types";

const LABEL = "block text-xs font-semibold uppercase tracking-wide text-slate-500";
const INPUT =
  "mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100";

const STUDENT_PERKS = [
  "Instant price estimate for every order",
  "Mock online payment (EasyPaisa / JazzCash / card)",
  "Order timeline from vendor approval to pickup",
];

const VENDOR_PERKS = [
  "See paid student orders the moment they arrive",
  "Preview documents and approve or reject with a reason",
  "Queue approved jobs for the connected printer",
];

export default function Signup() {
  const navigate = useNavigate();
  const { registerStudent, registerVendor } = useStore();
  const [role, setRole] = useState<Role>("student");
  const [name, setName] = useState("");
  const [shopName, setShopName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const isStudent = role === "student";

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    if (name.trim().length < 2) {
      setError(isStudent ? "Enter your full name." : "Enter the contact person's name.");
      return;
    }
    if (!isStudent && shopName.trim().length < 2) {
      setError("Enter your print shop name.");
      return;
    }
    const trimmedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (isStudent) {
      const result = registerStudent({
        name,
        email: trimmedEmail,
        studentId,
        phone,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      navigate("/student");
      return;
    }

    const result = registerVendor({
      name,
      shopName,
      email: trimmedEmail,
      phone,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    navigate("/vendor");
  };

  return (
    <AuthShell>
      <p className="text-sm font-medium text-indigo-600">Get started free</p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        {isStudent ? "Create your student account" : "Register your print shop"}
      </h1>
      <p className="mt-1.5 text-sm text-slate-500">
        {isStudent
          ? "Upload documents, pay online and track your print orders. This demo stores the account locally in your browser."
          : "Manage incoming paid orders, approve print jobs and connect a printer. This demo stores the account locally in your browser."}
      </p>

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
        {isStudent ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={LABEL} htmlFor="signup-name">
                Full name
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Hamza Ahmed"
                className={INPUT}
              />
            </div>
            <div>
              <label className={LABEL} htmlFor="signup-student-id">
                Student ID <span className="normal-case text-slate-400">(optional)</span>
              </label>
              <input
                id="signup-student-id"
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. BSCS-21-045"
                className={INPUT}
              />
            </div>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className={LABEL} htmlFor="signup-shop">
                Shop name
              </label>
              <input
                id="signup-shop"
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Campus Print Studio"
                className={INPUT}
              />
            </div>
            <div>
              <label className={LABEL} htmlFor="signup-name">
                Contact person
              </label>
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Bilal Ahmed"
                className={INPUT}
              />
            </div>
          </div>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL} htmlFor="signup-email">
              {isStudent ? "Campus email" : "Business email"}
            </label>
            <input
              id="signup-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={isStudent ? "you@campus.edu.pk" : "shop@printhub.pk"}
              className={INPUT}
            />
          </div>
          <div>
            <label className={LABEL} htmlFor="signup-phone">
              Phone <span className="normal-case text-slate-400">(optional)</span>
            </label>
            <input
              id="signup-phone"
              type="tel"
              autoComplete="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="+92 300 1234567"
              className={INPUT}
            />
          </div>
        </div>

        <div>
          <label className={LABEL} htmlFor="signup-password">
            Password
          </label>
          <input
            id="signup-password"
            type="password"
            autoComplete="new-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="At least 6 characters"
            className={INPUT}
          />
          <p className="mt-1.5 text-xs text-slate-400">
            Demo only – the password is not stored or sent anywhere.
          </p>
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
          {isStudent ? "Create student account" : "Register print shop"}
        </button>
      </form>

      <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-4">
        <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700">
          What you get
        </p>
        <ul className="mt-2.5 space-y-2 text-sm text-emerald-900">
          {(isStudent ? STUDENT_PERKS : VENDOR_PERKS).map((perk) => (
            <li key={perk} className="flex items-start gap-2">
              <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
              {perk}
            </li>
          ))}
        </ul>
      </div>

      <p className="mt-6 text-center text-sm text-slate-500">
        Already have an account?{" "}
        <Link to="/login" className="font-medium text-indigo-600 underline-offset-4 hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
