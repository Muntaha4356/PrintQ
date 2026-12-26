import { LandingHeader } from "@/components/landing-header";
import { Reveal } from "@/components/reveal";
import { WorkflowSection } from "@/components/workflow-section";
import { HeroImageCarousel } from "@/components/hero-image-carousel";
import Link from "next/link";
import { CheckIcon, ChevronRightIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

const STUDENT_BENEFITS = [
  "Register in seconds with your campus email",
  "Upload PDF, DOCX or PPTX and see the price instantly",
  "Pay online with a mock wallet or card",
  "Track every status change until pickup",
];

const SHOP_BENEFITS = [
  "See paid orders the moment a student checks out",
  "Preview each document and approve or reject with a reason",
  "Approved jobs queue for the Print Agent automatically",
  "Monitor printing, completion and errors in one feed",
];

function CapIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M22 10L12 5 2 10l10 5 10-5z" />
      <path d="M6 12v5c3 2 9 2 12 0v-5" />
      <path d="M22 10v6" />
    </svg>
  );
}

function ShopIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M3 9l1.8-5h14.4L21 9" />
      <path d="M4 9v11h16V9" />
      <path d="M9 20v-6h6v6" />
    </svg>
  );
}

function HelpIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      <path d="M9.1 9a3 3 0 0 1 5.8 1c0 2-3 2-3 4" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function FaqIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
      <path d="M14 2v6h6" />
      <path d="M8 13h8M8 17h6" />
    </svg>
  );
}

function MailIcon({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
      <rect x="2" y="4" width="20" height="16" rx="2" />
      <path d="M22 7l-10 6L2 7" />
    </svg>
  );
}

export default function HomePage() {
  return (
    <div className="landing-page-gradient min-h-screen text-foreground">
      <LandingHeader />

      {/* Hero — reference layout */}
      <div className="hero-gradient relative flex min-h-[calc(100vh-5rem)] flex-col overflow-hidden">
        <section className="relative flex flex-1 items-center overflow-hidden">
          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center gap-10 px-6 py-10 sm:px-8 lg:flex-row lg:items-center lg:gap-8 lg:px-[4.5rem] lg:py-10">
          <div className="hero-enter-left w-full shrink-0 lg:w-[44%]">

            <h1 className="font-serif text-[2.6rem] font-bold uppercase leading-[0.98] tracking-tight text-foreground sm:text-6xl lg:text-[4.15rem]">
              Your prints
              <br />
              without
              <br />
              <em className="font-medium italic normal-case text-primary">the wait.</em>
            </h1>

            <p className="mt-7 max-w-[27rem] text-base leading-relaxed text-foreground/75 sm:text-[17px]">
              Upload your files, customize your prints, pay online and collect them when they&apos;re
              ready.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                className="inline-flex h-12 items-center justify-center rounded-[2px] bg-primary px-8 text-xs font-bold uppercase tracking-[0.1em] text-primary-foreground transition hover:brightness-95"
              >
                Start Printing
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex h-12 items-center justify-center rounded-[2px] border border-primary bg-transparent px-8 text-xs font-bold uppercase tracking-[0.1em] text-primary transition hover:bg-secondary/60"
              >
                Learn More
              </a>
            </div>
          </div>

          <div className="hero-enter-right relative flex w-full justify-center lg:w-[56%] lg:justify-end">
            <HeroImageCarousel />
          </div>
          </div>
        </section>
      </div>

      <WorkflowSection />

      <Reveal delay={80}>
      {/* For Students & For the Print Shop */}
      <section id="features" className="flex min-h-screen w-full scroll-mt-24 items-center px-4 py-20 sm:px-6 lg:px-10">
        <div className="mx-auto grid w-full max-w-[1440px] gap-6 lg:grid-cols-2 lg:gap-8">
            <Card className="flex flex-col gap-6 border-border/70 bg-card/95 p-6 shadow-card sm:flex-row sm:p-8">
              <div className="relative z-10 flex flex-1 flex-col">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border/70 bg-secondary/60 text-primary">
                    <CapIcon className="h-5 w-5" />
                  </span>
                  <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-[1.65rem]">
                    For Students
                  </h2>
                  <span className="hidden h-px flex-1 bg-border sm:block" />
                </div>
                <ul className="mt-5 space-y-3">
                  {STUDENT_BENEFITS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/85">
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link href="/signup" className={buttonVariants({ className: "rounded-xl px-5" })}>
                    Sign up as a student
                    <ChevronRightIcon className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/student/new"
                    className={buttonVariants({ variant: "outline", className: "rounded-xl bg-card px-5" })}
                  >
                    Try a print order
                  </Link>
                </div>
              </div>
              <div className="relative hidden w-48 shrink-0 items-center justify-center sm:flex lg:w-44 xl:w-64 2xl:w-80">
                <img
                  src="/images/student.gif"
                  alt="PrintQ student ready-to-collect screen beside a printer"
                  className="mx-auto h-auto w-36 select-none object-contain sm:w-40 lg:w-40 xl:w-44 2xl:w-48"
                />
              </div>
            </Card>

            <Card className="flex flex-col gap-6 border-border/70 bg-card/95 p-6 shadow-card sm:flex-row sm:p-8">
              <div className="relative z-10 flex flex-1 flex-col">
                <div className="flex items-center gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border border-border/70 bg-secondary/60 text-primary">
                    <ShopIcon className="h-5 w-5" />
                  </span>
                  <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground sm:text-[1.65rem]">
                    For the Print Shop
                  </h2>
                  <span className="hidden h-px flex-1 bg-border sm:block" />
                </div>
                <ul className="mt-5 space-y-3">
                  {SHOP_BENEFITS.map((item) => (
                    <li key={item} className="flex items-start gap-2.5 text-sm leading-relaxed text-foreground/85">
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                      {item}
                    </li>
                  ))}
                </ul>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link href="/vendor" className={buttonVariants({ className: "rounded-xl px-5" })}>
                    Open vendor dashboard
                    <ChevronRightIcon className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/login?role=vendor"
                    className={buttonVariants({ variant: "outline", className: "rounded-xl bg-card px-5" })}
                  >
                    Vendor login
                  </Link>
                </div>
              </div>
              <div className="relative hidden w-48 shrink-0 items-center justify-center sm:flex lg:w-44 xl:w-64 2xl:w-80">
                <img
                  src="/images/vendor.gif"
                  alt="PrintQ vendor dashboard showing a new paid order beside a printer"
                  className="mx-auto h-auto w-36 select-none object-contain sm:w-40 lg:w-40 xl:w-44 2xl:w-48"
                />
              </div>
            </Card>
          </div>
        </section>
        </Reveal>

        <Reveal delay={70}>
        {/* 4th section — Quick & Easy Payments */}
        <section id="payments" className="flex min-h-screen w-full scroll-mt-24 items-center px-4 py-20 sm:px-6 lg:px-10">
          <div className="mx-auto w-full max-w-[1440px]">
            <div className="relative overflow-hidden rounded-[28px] border border-border/70 bg-card shadow-card">
              <div className="grid items-center gap-8 px-6 py-10 sm:px-10 sm:py-12 lg:grid-cols-[1.25fr_0.75fr] lg:gap-10 lg:px-14 lg:py-14">
                <div>
                  <span className="inline-flex items-center gap-2 rounded-full bg-[#FBF0D2] px-4 py-2 text-sm font-semibold text-[#14151A]">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-4 w-4" aria-hidden="true">
                      <path d="M3 7h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7z" />
                      <path d="M3 7l2-3h12l2 3" />
                      <path d="M16 13h3" />
                    </svg>
                    Secure Payments
                  </span>

                  <h2 className="mt-5 font-serif text-4xl font-bold leading-[1.05] tracking-tight text-foreground sm:text-5xl">
                    Quick &amp; Easy Payments
                    <br />
                    with{" "}
                    <span className="text-primary">
                      <span className="relative inline-block">
                        JazzCash
                        <span className="absolute -bottom-1 left-0 h-1.5 w-full rounded-full bg-[#F2B84B]" />
                      </span>
                    </span>
                  </h2>

                  <p className="mt-5 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
                    Pay for your prints in a few taps using JazzCash or other secure options.
                  </p>

                  <div className="mt-6 flex flex-wrap items-center gap-5 text-sm font-medium text-foreground sm:text-base">
                    <span className="inline-flex items-center gap-2.5">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 shrink-0 text-[#F2B84B]" aria-hidden="true">
                        <ellipse cx="12" cy="6" rx="7" ry="3" />
                        <path d="M5 6v4c0 1.7 3.1 3 7 3s7-1.3 7-3V6" />
                        <path d="M5 10v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4" />
                        <path d="M5 14v4c0 1.7 3.1 3 7 3s7-1.3 7-3v-4" />
                      </svg>
                      Budget-Friendly Rates
                    </span>
                    <span className="hidden h-6 w-px bg-border sm:block" />
                    <span className="inline-flex items-center gap-2.5">
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 shrink-0 text-[#F2B84B]" aria-hidden="true">
                        <path d="M12 3l7 3v6c0 4.5-3 7.5-7 9-4-1.5-7-4.5-7-9V6l7-3z" />
                        <path d="M9 12l2 2 4-4" />
                      </svg>
                      Fast &amp; Secure
                    </span>
                  </div>

                  <div className="mt-8">
                    <Link
                      href="/student/new"
                      className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-primary px-8 text-sm font-semibold text-primary-foreground transition hover:brightness-95"
                    >
                      Print Now
                      <ChevronRightIcon className="h-4 w-4" />
                    </Link>
                  </div>
                </div>

                <div className="relative flex items-center justify-center">
                  <img
                    src="/images/jazcash.gif"
                    alt="PrintQ phone showing a JazzCash payment confirmation"
                    className="h-auto w-full max-w-[300px] select-none rounded-[24px] object-contain sm:max-w-[340px]"
                  />
                </div>
              </div>
            </div>
          </div>
        </section>
        </Reveal>

        <Reveal delay={60}>
        {/* CTA banner */}
        <section className="flex min-h-screen w-full items-center px-4 py-20 sm:px-6 lg:px-10">
          <div className="mx-auto w-full max-w-[1440px]">
          <div className="relative w-full overflow-hidden rounded-[28px] border border-border/70 bg-gradient-to-r from-card via-card to-secondary/25 shadow-card">
            <div className="relative grid items-center gap-6 px-6 py-9 sm:px-8 sm:py-11 lg:grid-cols-[0.92fr_1.08fr] lg:gap-8 lg:px-10">
              <div className="relative flex items-center justify-center">
                <img
                  src="/images/section5.png"
                  alt="PrintQ dashboard showing the upload document screen"
                  className="relative z-10 w-full max-w-[340px] select-none object-contain saturate-[0.85] sm:max-w-[420px] lg:max-w-[460px]"
                />
              </div>
              <div>
                <h2 className="font-serif text-3xl font-bold leading-tight tracking-tight text-foreground sm:text-4xl">
                  Ready to skip the print shop queue?
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground">
                  Create a student account and place your first print order in under a minute. The
                  whole demo is free and runs locally.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link href="/signup" className={buttonVariants({ className: "rounded-xl px-5" })}>
                    Sign up free
                    <ChevronRightIcon className="h-4 w-4" />
                  </Link>
                  <Link
                    href="/login"
                    className={buttonVariants({ variant: "outline", className: "rounded-xl bg-card px-5" })}
                  >
                    Log in
                  </Link>
                  <Link
                    href="/vendor"
                    className="inline-flex items-center gap-2 px-2 text-sm font-semibold text-foreground/85 underline-offset-4 transition hover:text-primary hover:underline"
                  >
                    Explore the vendor demo
                    <ChevronRightIcon className="h-4 w-4" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
          </div>
        </section>
        </Reveal>

      <Reveal className="w-full">
      <footer className="w-full bg-[#14151A] text-[#F6F6F2]">
        <div className="relative w-full px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
          <div className="grid w-full gap-9 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.9fr_1.1fr] lg:gap-8">
            <div>
              <Link
                href="/"
                className="inline-flex items-center font-serif text-2xl font-semibold tracking-tight text-[#F6F6F2]"
              >
                PrintQ
              </Link>
              <p className="mt-2 text-xs font-medium text-[#F6F6F2]/65">Smart Campus Printing</p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#F6F6F2]">Navigate</h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#F6F6F2]/65">
                <li>
                  <Link href="/" className="transition hover:text-primary">Home</Link>
                </li>
                <li>
                  <a href="#how-it-works" className="transition hover:text-primary">How it Works</a>
                </li>
                <li>
                  <a href="#features" className="transition hover:text-primary">Features</a>
                </li>
                <li>
                  <Link href="/vendor" className="transition hover:text-primary">For Vendors</Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#F6F6F2]">Account</h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#F6F6F2]/65">
                <li>
                  <Link href="/login" className="transition hover:text-primary">Student Login</Link>
                </li>
                <li>
                  <Link href="/login?role=vendor" className="transition hover:text-primary">Vendor Login</Link>
                </li>
                <li>
                  <Link href="/signup" className="transition hover:text-primary">Get Started</Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="text-sm font-bold text-[#F6F6F2]">Support</h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-[#F6F6F2]/65">
                <li>
                  <a href="#features" className="inline-flex items-center gap-2 transition hover:text-primary">
                    <HelpIcon className="h-4 w-4 text-[#00A6D6]" />
                    Help Center
                  </a>
                </li>
                <li>
                  <a href="#features" className="inline-flex items-center gap-2 transition hover:text-primary">
                    <FaqIcon className="h-4 w-4 text-[#00A6D6]" />
                    FAQs
                  </a>
                </li>
                <li>
                  <Link href="/vendor" className="inline-flex items-center gap-2 transition hover:text-primary">
                    <MailIcon className="h-4 w-4 text-[#00A6D6]" />
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div className="relative hidden items-center justify-end lg:flex">
              <img
                src="/images/footer-image.png"
                alt="Stack of books"
                className="relative h-auto w-48 select-none object-contain saturate-[0.85] xl:w-64 2xl:w-72"
              />
            </div>
          </div>

          <div className="mt-9 flex flex-col gap-2 border-t border-white/10 pt-5 text-xs text-[#F6F6F2]/65 sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 PrintQ. All rights reserved.</p>
            <p>A campus printing solution for students and print vendors.</p>
          </div>
        </div>
      </footer>
      </Reveal>
    </div>
  );
}
