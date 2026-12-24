import { LandingHeader } from "@/components/landing-header";
import { Reveal } from "@/components/reveal";
import Link from "next/link";
import { CheckIcon, ChevronRightIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

interface JourneyStep {
  number: string;
  title: string;
  text: string;
  detail: string;
  image: string;
  sticker: string;
}

const JOURNEY_STEPS: JourneyStep[] = [
  {
    number: "01",
    title: "Upload Documents",
    text: "Submit your files from anywhere.",
    detail:
      "PDF, DOCX or PPTX – added in seconds to your PrintQ queue.",
    image: "/images/steps/1.png",
    sticker: "/stickers/paper-plane.png",
  },
  {
    number: "02",
    title: "Customize Prints",
    text: "Choose copies, colour and print settings.",
    detail:
      "Colour, sides, copies and pages with a live price estimate.",
    image: "/images/steps/2.png",
    sticker: "/stickers/magic-wand.png",
  },
  {
    number: "03",
    title: "Pay Online",
    text: "Review the cost and confirm your order.",
    detail:
      "Review the total, then pay with a mock wallet or card.",
    image: "/images/steps/3.png",
    sticker: "/stickers/envelope.png",
  },
  {
    number: "04",
    title: "We Print for You",
    text: "Your order is approved and printed at the campus shop.",
    detail:
      "Approved by the shop, then printed by the Print Agent.",
    image: "/images/steps/4.png",
    sticker: "/stickers/printer.png",
  },
  {
    number: "05",
    title: "Collect Your Prints",
    text: "Get notified when ready and pick them up.",
    detail:
      "Follow the live timeline and pick up at the counter.",
    image: "/images/steps/5.png",
    sticker: "/stickers/fairy-wings.png",
  },
];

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
    <div className="min-h-screen text-foreground">
      {/* Hero — matches docs/assets/LandingPage/hero-page-ref.png, fills the viewport */}
      <div className="hero-gradient relative flex min-h-screen flex-col overflow-hidden">
        <LandingHeader />
        <section className="relative flex flex-1 items-center overflow-hidden">
          <img
            src="/stickers/botanical-sprig.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -left-12 -top-10 hidden w-72 rotate-6 opacity-90 sm:block"
          />
          <img
            src="/stickers/botanical-sprig.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-14 -right-10 hidden w-80 -scale-x-100 rotate-6 opacity-90 sm:block"
          />
          <img
            src="/stickers/botanical-sprig.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -right-12 top-1/2 hidden w-36 -scale-x-100 -rotate-12 opacity-70 lg:block"
          />

          <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-col items-center gap-8 px-6 py-10 sm:px-8 lg:flex-row lg:items-center lg:gap-0 lg:px-10 lg:py-12">
          <div className="hero-enter-left w-full shrink-0 lg:w-[44%]">
            <div className="flex items-center gap-4">
              <span className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary/90 sm:text-xs">
                Smart campus printing
              </span>
              <span className="hidden h-px w-24 bg-[oklch(0.72_0.09_68/0.55)] sm:block" />
            </div>

            <h1 className="mt-5 font-serif text-[2.75rem] font-bold leading-[1.04] tracking-tight text-foreground sm:text-6xl lg:text-[4.3rem]">
              Your documents.
              <br />
              Printed without
              <br />
              <em className="italic text-[oklch(0.56_0.115_58)]">the wait.</em>
            </h1>

            <p className="mt-5 max-w-[27rem] text-base leading-relaxed text-muted-foreground sm:text-lg">
              Upload your files, customize your prints, pay online and collect them when they&apos;re
              ready.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                href="/signup"
                className={buttonVariants({
                  size: "lg",
                  className: "rounded-xl px-6 text-base shadow-gold",
                })}
              >
                Start Printing
                <ChevronRightIcon className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex h-11 items-center justify-center rounded-xl border border-primary/50 bg-card/85 px-6 text-base font-semibold text-foreground shadow-xs transition hover:bg-secondary/60"
              >
                Explore How It Works
              </a>
            </div>
          </div>

          <div className="hero-enter-right relative w-full lg:w-[56%]">
            <img
              src="/images/herosection-image.png"
              alt="PrintQ laptop showing the student dashboard next to a printer, with pages flying along a golden ribbon"
              className="mx-auto w-full max-w-[760px] select-none drop-shadow-[0_28px_46px_oklch(0.45_0.08_55/0.22)] lg:w-[118%] lg:max-w-none"
            />
          </div>
          </div>
        </section>
      </div>

      <div className="space-y-16 pb-20 pt-16 sm:space-y-20 sm:pb-24 sm:pt-20 lg:space-y-28 lg:pb-32 lg:pt-24">
      <Reveal className="w-full">
      {/* Journey steps — merged "Everything in one place" + "How it works", full width */}
      <section id="how-it-works" className="w-full scroll-mt-24 px-2 sm:px-4 lg:px-6">
        <div className="relative w-full overflow-hidden rounded-[28px] border border-border/70 bg-card px-4 pb-16 pt-10 shadow-card sm:px-8 sm:pb-20 sm:pt-12 lg:px-12 lg:pb-28 lg:pt-14">
          <img
            src="/stickers/botanical-sprig.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -left-8 -top-8 hidden w-40 rotate-6 opacity-45 saturate-[0.85] lg:block"
          />
          <img
            src="/stickers/botanical-sprig.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-10 -right-8 hidden w-44 -scale-x-100 rotate-6 opacity-45 saturate-[0.85] lg:block"
          />

          <div className="relative mx-auto max-w-2xl text-center">
            <div className="flex items-center justify-center gap-4">
              <span className="hidden h-px w-14 bg-border sm:block" />
              <p className="text-[11px] font-bold uppercase tracking-[0.18em] text-primary/90">
                The PrintQ Journey
              </p>
              <span className="hidden h-px w-14 bg-border sm:block" />
            </div>
            <h2 className="mt-2.5 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
              From upload to collection.
            </h2>
            <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground sm:text-base">
              From upload to pickup, every part of the journey is covered – for both sides of the
              counter.
            </p>
          </div>

          <ol className="relative mt-10 grid w-full grid-cols-1 gap-6 gap-y-10 sm:grid-cols-2 lg:grid-cols-3 lg:gap-7 xl:grid-cols-5 xl:gap-6 2xl:gap-8">
            {JOURNEY_STEPS.map((step) => (
              <li key={step.number} className="h-full">
                <Card
                  className="flex h-full flex-col overflow-hidden border-border/70 p-3 pb-4 transition duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-gold 2xl:aspect-square"
                  sticker={step.sticker}
                  stickerClassName="bottom-2 right-2 w-9 opacity-35 saturate-50"
                >
                  <div className="relative flex min-h-[6rem] flex-1 overflow-hidden rounded-xl border border-border/60 bg-secondary/25">
                    <img
                      src={step.image}
                      alt={step.title}
                      className="absolute inset-0 h-full w-full object-cover saturate-[0.82]"
                    />
                    <span className="absolute bottom-2 left-1/2 -translate-x-1/2 rounded-full border border-border/80 bg-card/90 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-primary shadow-xs backdrop-blur-sm">
                      {step.number}
                    </span>
                  </div>
                  <div className="px-1 pt-3 text-center">
                    <h3 className="font-serif text-base font-bold leading-tight tracking-tight text-foreground sm:text-[17px]">
                      {step.title}
                    </h3>
                    <p className="mt-1 text-[12px] font-semibold leading-snug text-foreground/80 sm:text-[13px]">
                      {step.text}
                    </p>
                    <p className="mt-1 text-[11px] leading-snug text-muted-foreground">
                      {step.detail}
                    </p>
                  </div>
                </Card>
              </li>
            ))}
          </ol>
        </div>
      </section>
      </Reveal>

      <Reveal delay={80}>
      {/* For Students & For the Print Shop */}
      <section id="features" className="w-full scroll-mt-24 px-4 sm:px-6 lg:px-10">
        <div className="grid w-full gap-5 lg:grid-cols-2 lg:gap-6">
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
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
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
                  src="/stickers/pixie-dust.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 right-0 w-10 select-none opacity-55 saturate-75"
                />
                <img
                  src="/images/students.png"
                  alt="Stack of books and a flower"
                  className="h-auto w-full select-none object-contain saturate-[0.85]"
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
                      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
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
                  src="/stickers/pixie-dust.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-2 right-0 w-10 select-none opacity-55 saturate-75"
                />
                <img
                  src="/images/print-shop.png"
                  alt="Printer with a page coming out"
                  className="h-auto w-full select-none object-contain saturate-[0.85]"
                />
              </div>
            </Card>
          </div>
        </section>
        </Reveal>

        <Reveal delay={60}>
        {/* CTA banner */}
        <section className="w-full px-4 sm:px-6 lg:px-10">
          <div className="relative w-full overflow-hidden rounded-[28px] border border-border/70 bg-gradient-to-r from-card via-card to-secondary/25 shadow-card">
            <img
              src="/stickers/botanical-sprig.png"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-8 hidden w-36 -scale-x-100 rotate-6 opacity-35 saturate-[0.85] lg:block"
            />
            <div className="relative grid items-center gap-6 px-6 py-9 sm:px-8 sm:py-11 lg:grid-cols-[0.92fr_1.08fr] lg:gap-8 lg:px-10">
              <div className="relative flex items-center justify-center">
                <img
                  src="/stickers/botanical-sprig.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute -left-2 bottom-1 z-0 w-24 rotate-6 select-none opacity-85 saturate-[0.9] sm:w-32 lg:-left-4 lg:w-36"
                />
                <img
                  src="/stickers/pixie-dust.png"
                  alt=""
                  aria-hidden="true"
                  className="pointer-events-none absolute right-0 top-1 z-0 w-16 select-none opacity-75 saturate-[0.9] sm:w-20 lg:right-2 lg:w-24"
                />
                <Sparkle className="star-twinkle pointer-events-none absolute left-6 top-4 h-4 w-4 text-amber-300/90 sm:h-5 sm:w-5" />
                <Sparkle className="star-twinkle pointer-events-none absolute bottom-8 right-8 h-3 w-3 text-amber-300/80" />
                <img
                  src="/images/middle-section.png"
                  alt="PrintQ laptop with pages flying out"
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
        </section>
        </Reveal>
      </div>

      <Reveal className="w-full">
      <footer className="w-full border-t border-border/80 bg-gradient-to-b from-card/90 via-card/75 to-secondary/35 shadow-[0_-18px_40px_-30px_oklch(0.45_0.08_55/0.35)] backdrop-blur-sm">
        <div className="relative w-full px-4 py-10 sm:px-6 lg:px-10 lg:py-12">
          <div className="grid w-full gap-9 lg:grid-cols-[1.2fr_0.8fr_0.8fr_0.9fr_1.1fr] lg:gap-8">
            <div>
              <Link href="/" className="flex items-center gap-2">
                <img src="/images/logo.png" alt="PrintQ" className="h-12 w-auto select-none" />
              </Link>
              <p className="mt-2 text-xs font-medium text-muted-foreground">Smart Campus Printing</p>
            </div>

            <div>
              <h3 className="text-sm font-bold text-foreground">Navigate</h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-muted-foreground">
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
              <h3 className="text-sm font-bold text-foreground">Account</h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-muted-foreground">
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
              <h3 className="text-sm font-bold text-foreground">Support</h3>
              <ul className="mt-3.5 space-y-2.5 text-sm text-muted-foreground">
                <li>
                  <a href="#features" className="inline-flex items-center gap-2 transition hover:text-primary">
                    <HelpIcon className="h-4 w-4 text-primary/80" />
                    Help Center
                  </a>
                </li>
                <li>
                  <a href="#features" className="inline-flex items-center gap-2 transition hover:text-primary">
                    <FaqIcon className="h-4 w-4 text-primary/80" />
                    FAQs
                  </a>
                </li>
                <li>
                  <Link href="/vendor" className="inline-flex items-center gap-2 transition hover:text-primary">
                    <MailIcon className="h-4 w-4 text-primary/80" />
                    Contact Us
                  </Link>
                </li>
              </ul>
            </div>

            <div className="relative hidden items-center justify-end lg:flex">
              <img
                src="/stickers/pixie-dust-bottle.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -left-6 bottom-2 w-16 select-none opacity-60 saturate-[0.85]"
              />
              <img
                src="/stickers/pixie-dust.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -top-4 right-28 w-16 select-none opacity-65 saturate-[0.85]"
              />
              <Sparkle className="star-twinkle pointer-events-none absolute -left-1 top-1 h-3.5 w-3.5 text-amber-300/80" />
              <Sparkle className="star-twinkle pointer-events-none absolute right-2 top-6 h-4 w-4 text-amber-300/80" />
              <Sparkle className="star-twinkle pointer-events-none absolute right-24 top-0 h-3 w-3 text-amber-300/70" />
              <img
                src="/images/footer.png"
                alt="Books and flowers"
                className="relative h-auto w-48 select-none object-contain saturate-[0.85] xl:w-64 2xl:w-72"
              />
            </div>
          </div>

          <div className="mt-9 flex flex-col gap-2 border-t border-border/70 pt-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 PrintQ. All rights reserved.</p>
            <p>A campus printing solution for students and print vendors.</p>
          </div>
        </div>
      </footer>
      </Reveal>
    </div>
  );
}
