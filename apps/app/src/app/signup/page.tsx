"use client";

import { useEffect, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { AuthPageShell } from "@/components/auth-page-shell";
import {
  AuthField,
  IdCardIcon,
  MailIcon,
  PasswordField,
  PhoneIcon,
  RoleTabs,
  ShopIcon,
  UserIcon,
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

export default function SignupPage() {
  const router = useRouter();
  const { registerStudent, registerVendor } = useStore();
  const [role, setRole] = useState<Role>("student");
  const [name, setName] = useState("");
  const [shopName, setShopName] = useState("");
  const [studentId, setStudentId] = useState("");
  const [phone, setPhone] = useState("");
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

  const isStudent = role === "student";

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (loading) return;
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

    setLoading(true);
    try {
      if (isStudent) {
        const result = await registerStudent({
          name,
          email: trimmedEmail,
          password,
          studentId,
          phone,
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        router.push("/student");
        return;
      }

      const result = await registerVendor({
        name,
        shopName,
        email: trimmedEmail,
        password,
        phone,
      });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push("/vendor");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the account.");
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
        <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Get started free</p>
        <span className="h-px w-10 bg-primary/30" />
        <Sparkle className="h-3 w-3 text-[#F2B84B]" />
      </div>

      <h1 className="mt-3 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-[2.55rem] sm:leading-[1.08]">
        {isStudent ? "Create your student account" : "Register your print shop"}
      </h1>
      <p className="mt-3 max-w-lg text-sm leading-relaxed text-muted-foreground sm:text-base">
        {isStudent
          ? "Create an account to upload documents, pay online and track your print orders in one place."
          : "Register your print shop to review paid orders, approve print jobs and connect your printer."}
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
        <div className="grid gap-5 sm:grid-cols-2">
          {isStudent ? (
            <>
              <AuthField
                id="signup-name"
                label="Full name"
                icon={<UserIcon />}
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Hamza Ahmed"
              />
              <AuthField
                id="signup-student-id"
                label={
                  <>
                    Student ID <span className="normal-case tracking-normal text-muted-foreground/80">(optional)</span>
                  </>
                }
                icon={<IdCardIcon />}
                type="text"
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                placeholder="e.g. BSCS-21-045"
              />
            </>
          ) : (
            <>
              <AuthField
                id="signup-shop"
                label="Shop name"
                icon={<ShopIcon />}
                type="text"
                value={shopName}
                onChange={(e) => setShopName(e.target.value)}
                placeholder="e.g. Campus Print Studio"
              />
              <AuthField
                id="signup-name"
                label="Contact person"
                icon={<UserIcon />}
                type="text"
                autoComplete="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Bilal Ahmed"
              />
            </>
          )}
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <AuthField
            id="signup-email"
            label={isStudent ? "Campus email" : "Business email"}
            icon={<MailIcon />}
            type="email"
            autoComplete="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder={isStudent ? "you@campus.edu.pk" : "shop@printhub.pk"}
          />
          <AuthField
            id="signup-phone"
            label={
              <>
                Phone <span className="normal-case tracking-normal text-muted-foreground/80">(optional)</span>
              </>
            }
            icon={<PhoneIcon />}
            type="tel"
            autoComplete="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="+92 300 1234567"
          />
        </div>

        <PasswordField
          id="signup-password"
          label="Password"
          value={password}
          onChange={setPassword}
          placeholder="At least 6 characters"
          autoComplete="new-password"
          hint="Use at least 6 characters."
        />

        {error && (
          <div className="flex items-start gap-2 rounded-xl border border-destructive/30 bg-destructive/10 px-3.5 py-3 text-sm text-destructive">
            <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <Button type="submit" disabled={loading} className="h-12 w-full rounded-xl px-5 text-[15px]">
          {loading
            ? isStudent
              ? "Creating account…"
              : "Registering print shop…"
            : isStudent
              ? "Create student account"
              : "Register print shop"}
          {!loading && <ChevronRightIcon className="h-4 w-4" />}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-foreground/80">
        Already have an account?{" "}
        <Link
          href="/login"
          className="font-bold text-primary underline underline-offset-4 hover:text-primary/80"
        >
          Log in
        </Link>
      </p>
    </AuthPageShell>
  );
}
