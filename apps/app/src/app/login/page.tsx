"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthPageShell } from "@/components/auth-page-shell";
import {
  AuthField,
  MailIcon,
  PasswordField,
  RoleTabs,
} from "@/components/auth-ui";
import { AlertIcon, ChevronRightIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { useStore } from "@/lib/store";
import type { Role, Student, Vendor } from "@/lib/types";

function Sparkle({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path
        d="M12 0c.7 7 4.5 10.8 12 12-7.5 1.2-11.3 5-12 12-.7-7-4.5-10.8-12-12C7.5 10.8 11.3 7 12 0Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function LoginPage() {
  const router = useRouter();
  const { state, login } = useStore();
  const [role, setRole] = useState<Role>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("role") === "vendor") {
      setRole("vendor");
    }
  }, []);

  const sampleVendor = state.vendors[0];

  const fillStudent = (student: Student) => {
    setRole("student");
    setEmail(student.email);
    setPassword("printq1234");
    setError(null);
  };

  const fillVendor = (vendorAccount: Vendor) => {
    setRole("vendor");
    setEmail(vendorAccount.email);
    setPassword("printq1234");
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
      setError("Password must be at least 4 characters.");
      return;
    }

    const result = login(role, trimmedEmail);
    if (!result.ok) {
      setError(result.error);
      return;
    }
    router.push(role === "student" ? "/student" : "/vendor");
  };

  return (
    <AuthPageShell
      imageSrc="/images/section5.png"
      imageAlt="PrintQ dashboard showing the upload document screen"
    >
      <div className="flex items-center gap-3">
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Welcome back</p>
        <span className="h-px w-10 bg-primary/30" />
        <Sparkle className="h-3 w-3 text-[#F2B84B]" />
      </div>

      <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-[2.55rem] sm:leading-[1.08]">
        Log in to PrintQ
      </h1>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
        Choose your role and sign in to continue to your dashboard.
      </p>

      <div className="mt-7">
        <RoleTabs
          role={role}
          onChange={(next) => {
            setRole(next);
            setError(null);
          }}
        />
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-5" noValidate>
        <AuthField
          id="login-email"
          label="Email address"
          icon={<MailIcon />}
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder={role === "student" ? "you@campus.edu.pk" : sampleVendor?.email}
        />

        <PasswordField
          id="login-password"
          label="Password"
          value={password}
          onChange={setPassword}
          placeholder="••••••••"
          autoComplete="current-password"
          hint="Use at least 4 characters."
        />

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Button type="submit" className="h-12 w-full rounded-xl px-5 text-[15px]">
          {role === "student" ? "Log in as student" : "Log in as vendor"}
          <ChevronRightIcon className="h-4 w-4" />
        </Button>
      </form>

      <div className="mt-6 rounded-xl border border-border/70 bg-card/70 p-4">
        <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-muted-foreground">
          Quick sign-in
        </p>
        <div className="mt-2.5 flex flex-wrap gap-2">
          {state.students.map((student) => (
            <button
              key={student.id}
              type="button"
              onClick={() => fillStudent(student)}
              className="rounded-lg border border-border/80 bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
            >
              {student.name}
            </button>
          ))}
          {state.vendors.map((vendorAccount) => (
            <button
              key={vendorAccount.id}
              type="button"
              onClick={() => fillVendor(vendorAccount)}
              className="rounded-lg border border-border/80 bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground transition hover:border-primary/40 hover:text-foreground"
            >
              {vendorAccount.shopName} (vendor)
            </button>
          ))}
        </div>
        <p className="mt-2.5 text-[11px] leading-relaxed text-muted-foreground">
          Choose an account to fill the form, then sign in.
        </p>
      </div>

      <p className="mt-6 text-center text-sm text-foreground/80">
        New to PrintQ?{" "}
        <Link
          href="/signup"
          className="font-bold text-primary underline underline-offset-4 hover:text-primary/80"
        >
          Create an account
        </Link>
      </p>
    </AuthPageShell>
  );
}
