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
import type { Role } from "@/lib/types";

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
  const { login } = useStore();
  const [role, setRole] = useState<Role>("student");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("role") === "vendor") {
      setRole("vendor");
    }
  }, []);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
    setError(null);

    const trimmedEmail = email.trim().toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(trimmedEmail)) {
      setError("Enter a valid email address.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setLoading(true);
    try {
      const result = await login(role, trimmedEmail, password);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push(role === "student" ? "/student" : "/vendor");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not log in.");
    } finally {
      setLoading(false);
    }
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
          placeholder={role === "student" ? "you@campus.edu.pk" : "shop@printhub.pk"}
        />

        <PasswordField
          id="login-password"
          label="Password"
          value={password}
          onChange={setPassword}
          placeholder="••••••••"
          autoComplete="current-password"
          hint="Use at least 6 characters."
        />

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Button type="submit" disabled={loading} className="h-12 w-full rounded-xl px-5 text-[15px]">
          {loading ? (
            <>
              <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
              Logging in…
            </>
          ) : (
            <>
              {role === "student" ? "Log in as student" : "Log in as vendor"}
              <ChevronRightIcon className="h-4 w-4" />
            </>
          )}
        </Button>
      </form>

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
