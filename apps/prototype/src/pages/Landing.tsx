import type { ComponentType } from "react";
import { Link } from "react-router-dom";
import { StatusPill } from "../components/StatusPill";
import {
  CheckIcon,
  ChevronRightIcon,
  ClockIcon,
  CreditCardIcon,
  LogoIcon,
  ShieldIcon,
  SlidersIcon,
  UploadIcon,
  ZapIcon,
} from "../components/icons";
import { formatPKR } from "../lib/format";
import { computePrice, RATES } from "../lib/pricing";
import { useStore } from "../lib/store";

type IconComponent = ComponentType<{ className?: string }>;

interface Feature {
  icon: IconComponent;
  title: string;
  text: string;
}

const FEATURES: Feature[] = [
  {
    icon: UploadIcon,
    title: "Upload any campus document",
    text: "PDF, DOCX and PPTX files – pick one from your device or start from a sample document.",
  },
  {
    icon: SlidersIcon,
    title: "Your print, your way",
    text: "Black & white or colour, single or double-sided, and as many copies as you need.",
  },
  {
    icon: ZapIcon,
    title: "Live price estimate",
    text: "The cost updates the moment you change a setting – no surprises at the counter.",
  },
  {
    icon: CreditCardIcon,
    title: "Pay online (mock)",
    text: "EasyPaisa, JazzCash or card – simulated payments keep the demo safe and free.",
  },
  {
    icon: ShieldIcon,
    title: "Vendor approval first",
    text: "The print shop reviews every paid order and previews your document before printing.",
  },
  {
    icon: ClockIcon,
    title: "Real-time order tracking",
    text: "Follow your order from payment to approval, printing and pickup on one timeline.",
  },
];

interface Step {
  icon: IconComponent;
  title: string;
  text: string;
}

const STEPS: Step[] = [
  {
    icon: UploadIcon,
    title: "Upload & customise",
    text: "Add your file, choose colour, sides and copies. The price is calculated instantly.",
  },
  {
    icon: CreditCardIcon,
    title: "Pay online",
    text: "Confirm the total with a mock EasyPaisa, JazzCash or card payment.",
  },
  {
    icon: ShieldIcon,
    title: "Vendor approves",
    text: "The print shop previews the document and approves the job (or rejects it with a reason).",
  },
  {
    icon: LogoIcon,
    title: "Printed & ready",
    text: "The Print Agent sends the approved job to the connected printer – you just collect it.",
  },
];

interface TrackStep {
  label: string;
  detail: string;
  done?: boolean;
  active?: boolean;
}

const TRACK_STEPS: TrackStep[] = [
  { label: "Payment confirmed", detail: "EasyPaisa · mock", done: true },
  { label: "Vendor approved", detail: "PrintHub Campus", done: true },
  { label: "Printing", detail: "Lab LaserJet 1020", active: true },
  { label: "Ready for pickup", detail: "Collection counter" },
];

function SectionHeading({ eyebrow, title, text }: { eyebrow: string; title: string; text: string }) {
  return (
    <div className="mx-auto max-w-2xl text-center">
      <p className="text-xs font-semibold uppercase tracking-wide text-indigo-600">{eyebrow}</p>
      <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-900 sm:text-3xl">
        {title}
      </h2>
      <p className="mt-2 text-sm leading-relaxed text-slate-500 sm:text-base">{text}</p>
    </div>
  );
}

function Bullet({ text }: { text: string }) {
  return (
    <li className="flex items-start gap-2 text-sm text-slate-600">
      <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-500" />
      {text}
    </li>
  );
}

function SnapshotCard({ value, label, hint }: { value: string; label: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-2xl font-semibold tracking-tight text-slate-900">{value}</p>
      <p className="mt-1 text-sm font-medium text-slate-700">{label}</p>
      <p className="mt-0.5 text-xs text-slate-400">{hint}</p>
    </div>
  );
}

export default function Landing() {
  const { state } = useStore();
  const pending = state.orders.filter((o) => o.status === "paid").length;
  const completed = state.orders.filter((o) => o.status === "completed").length;
  const exampleTotal = computePrice({ color: false, sides: "double", copies: 2, pages: 12 });

  return (
    <div className="space-y-16 pb-4 sm:space-y-20">
      {/* Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-slate-900 px-6 py-14 text-white sm:px-10 sm:py-16 lg:py-20">
        <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-indigo-500/25 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -left-16 h-72 w-72 rounded-full bg-sky-500/15 blur-3xl" />
        <div className="relative grid gap-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1 text-xs font-medium text-slate-300">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
              Smart campus printing · interactive prototype
            </span>
            <h1 className="mt-5 text-4xl font-semibold tracking-tight sm:text-5xl lg:text-[3.35rem] lg:leading-[1.05]">
              Campus printing,
              <br />
              <span className="text-indigo-300">without the queue.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg">
              PrintQ lets students upload a document, choose print settings, pay online and collect
              their prints – while the campus print shop approves and prints automatically from one
              desktop agent.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-indigo-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-400"
              >
                Create a free account
                <ChevronRightIcon className="h-4 w-4" />
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-white/20 bg-white/5 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/10"
              >
                Log in
              </Link>
              <a
                href="#how-it-works"
                className="px-2 text-sm font-medium text-slate-300 underline-offset-4 transition hover:text-white hover:underline"
              >
                See how it works
              </a>
            </div>
            <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm text-slate-400">
              <span className="flex items-center gap-2">
                <CheckIcon className="h-4 w-4 text-emerald-400" />
                PDF, DOCX &amp; PPTX
              </span>
              <span className="flex items-center gap-2">
                <CheckIcon className="h-4 w-4 text-emerald-400" />
                Live price estimate
              </span>
              <span className="flex items-center gap-2">
                <CheckIcon className="h-4 w-4 text-emerald-400" />
                Free &amp; open source
              </span>
            </div>
          </div>

          {/* Hero visual: mock order tracker */}
          <div className="relative mx-auto w-full max-w-sm">
            <div className="rounded-3xl bg-white p-5 text-slate-900 shadow-2xl ring-1 ring-white/10 sm:p-6">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    Order PQ-1003
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-slate-900">
                    Operating Systems Assignment
                  </p>
                </div>
                <StatusPill status="printing" />
              </div>

              <div className="mt-5 space-y-3">
                {TRACK_STEPS.map((step, i) => (
                  <div key={step.label} className="flex items-start gap-3">
                    <div className="flex flex-col items-center self-stretch">
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full text-[10px] font-semibold ${
                          step.done
                            ? "bg-emerald-500 text-white"
                            : step.active
                              ? "bg-indigo-600 text-white ring-4 ring-indigo-100"
                              : "border border-slate-300 bg-white text-slate-400"
                        }`}
                      >
                        {step.done ? (
                          <CheckIcon className="h-3 w-3" />
                        ) : step.active ? (
                          <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-white" />
                        ) : (
                          i + 1
                        )}
                      </span>
                      {i < TRACK_STEPS.length - 1 && (
                        <span className="mt-1 w-px flex-1 bg-slate-200" />
                      )}
                    </div>
                    <div className="pb-1">
                      <p
                        className={`text-xs font-semibold ${
                          step.active
                            ? "text-indigo-700"
                            : step.done
                              ? "text-slate-800"
                              : "text-slate-400"
                        }`}
                      >
                        {step.label}
                      </p>
                      <p className="text-[11px] text-slate-400">{step.detail}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-4 flex items-center justify-between rounded-xl bg-slate-50 px-3.5 py-3 text-xs">
                <span className="text-slate-500">B&amp;W · Double-sided · 1 copy · 6 pages</span>
                <span className="font-semibold text-slate-900">{formatPKR(24)}</span>
              </div>
            </div>
            <div className="absolute -bottom-5 -right-4 hidden items-center gap-2 rounded-2xl bg-slate-800 px-4 py-3 text-xs font-medium text-white shadow-xl ring-1 ring-white/10 sm:flex">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
              </span>
              Print Agent connected
            </div>
          </div>
        </div>
      </section>

      {/* Demo snapshot */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <SnapshotCard
          value={String(state.students.length)}
          label="Students in demo"
          hint="Sample accounts ready to use"
        />
        <SnapshotCard
          value={String(state.orders.length)}
          label="Orders in the demo"
          hint="Seeded across every status"
        />
        <SnapshotCard
          value={String(pending)}
          label="Awaiting approval"
          hint="Paid – waiting for the vendor"
        />
        <SnapshotCard
          value={String(completed)}
          label="Completed prints"
          hint="Printed and ready for pickup"
        />
      </section>

      {/* Features */}
      <section id="features" className="scroll-mt-24">
        <SectionHeading
          eyebrow="Everything in one place"
          title="Built for students, trusted by the print shop"
          text="From upload to pickup, every part of the journey is covered – for both sides of the counter."
        />
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {FEATURES.map((feature) => (
            <div
              key={feature.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 transition hover:border-indigo-200 hover:shadow-sm"
            >
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-indigo-50 text-indigo-600">
                <feature.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">{feature.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{feature.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="scroll-mt-24">
        <SectionHeading
          eyebrow="How it works"
          title="Four steps from file to printout"
          text="Students stay in the browser; the print shop stays in control of what gets printed."
        />
        <ol className="mt-8 grid gap-4 md:grid-cols-4">
          {STEPS.map((step, index) => (
            <li key={step.title} className="rounded-2xl border border-slate-200 bg-white p-5">
              <span className="text-xs font-semibold uppercase tracking-wide text-indigo-500">
                Step {index + 1}
              </span>
              <span className="mt-4 grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-700">
                <step.icon className="h-5 w-5" />
              </span>
              <h3 className="mt-4 text-sm font-semibold text-slate-900">{step.title}</h3>
              <p className="mt-1.5 text-sm leading-relaxed text-slate-500">{step.text}</p>
            </li>
          ))}
        </ol>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-semibold text-slate-900">For students</h3>
            <ul className="mt-4 space-y-2.5">
              <Bullet text="Register in seconds with your campus email" />
              <Bullet text="Upload PDF, DOCX or PPTX and see the price instantly" />
              <Bullet text="Pay online with a mock wallet or card" />
              <Bullet text="Track every status change until pickup" />
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/signup"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
              >
                Sign up as a student
              </Link>
              <Link
                to="/student/new"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              >
                Try a print order
              </Link>
            </div>
          </div>

          <div className="flex flex-col rounded-2xl border border-slate-200 bg-white p-6">
            <h3 className="text-base font-semibold text-slate-900">For the print shop</h3>
            <ul className="mt-4 space-y-2.5">
              <Bullet text="See paid orders the moment a student checks out" />
              <Bullet text="Preview each document and approve or reject with a reason" />
              <Bullet text="Approved jobs queue for the Print Agent automatically" />
              <Bullet text="Monitor printing, completion and errors in one feed" />
            </ul>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link
                to="/vendor"
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
              >
                Open vendor dashboard
              </Link>
              <Link
                to="/login"
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
              >
                Vendor login
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="scroll-mt-24">
        <SectionHeading
          eyebrow="Transparent pricing"
          title="Simple per-page rates"
          text="The cost is calculated automatically from pages × rate per page × copies."
        />
        <div className="mt-8 grid gap-5 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-200 p-4">
                <p className="text-sm font-semibold text-slate-900">Black &amp; White</p>
                <p className="mt-1 text-xs text-slate-400">Notes, assignments, past papers</p>
                <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
                  {formatPKR(RATES.bw.single)}
                  <span className="text-sm font-normal text-slate-400"> / page single</span>
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {formatPKR(RATES.bw.double)} / page double-sided
                </p>
              </div>
              <div className="rounded-xl border border-indigo-200 bg-indigo-50/40 p-4">
                <p className="text-sm font-semibold text-slate-900">Colour</p>
                <p className="mt-1 text-xs text-slate-400">Slides, posters, project covers</p>
                <p className="mt-4 text-3xl font-semibold tracking-tight text-slate-900">
                  {formatPKR(RATES.color.single)}
                  <span className="text-sm font-normal text-slate-400"> / page single</span>
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  {formatPKR(RATES.color.double)} / page double-sided
                </p>
              </div>
            </div>
            <p className="mt-4 text-xs leading-relaxed text-slate-400">
              Rates are in PKR. Total = rate per page × pages × copies. Payments in this prototype
              are mocked – no real money is charged.
            </p>
          </div>

          <div className="flex flex-col rounded-2xl bg-slate-900 p-5 text-white sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-indigo-300">
              Example order
            </p>
            <p className="mt-2 text-sm font-medium">Data Structures Notes</p>
            <ul className="mt-4 space-y-2 text-sm text-slate-300">
              <li className="flex justify-between gap-4">
                <span>Pages</span>
                <span>12</span>
              </li>
              <li className="flex justify-between gap-4">
                <span>Black &amp; White · Double-sided</span>
                <span>{formatPKR(RATES.bw.double)} / page</span>
              </li>
              <li className="flex justify-between gap-4">
                <span>Copies</span>
                <span>2</span>
              </li>
            </ul>
            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-4">
              <span className="text-sm text-slate-300">Total</span>
              <span className="text-2xl font-semibold tracking-tight">
                {formatPKR(exampleTotal)}
              </span>
            </div>
            <Link
              to="/signup"
              className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-500 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-400"
            >
              Start your order
              <ChevronRightIcon className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden rounded-3xl bg-indigo-600 px-6 py-12 text-center text-white sm:px-10 sm:py-14">
        <div className="pointer-events-none absolute -left-16 -top-20 h-56 w-56 rounded-full bg-white/10 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 -right-10 h-64 w-64 rounded-full bg-indigo-400/30 blur-3xl" />
        <div className="relative mx-auto max-w-2xl">
          <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">
            Ready to skip the print shop queue?
          </h2>
          <p className="mt-3 text-base leading-relaxed text-indigo-100">
            Create a student account and place your first print order in under a minute. The whole
            demo is free and runs locally.
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-medium text-indigo-700 transition hover:bg-indigo-50"
            >
              Sign up free
              <ChevronRightIcon className="h-4 w-4" />
            </Link>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-white/20"
            >
              Log in
            </Link>
            <Link
              to="/vendor"
              className="px-2 text-sm font-medium text-indigo-100 underline-offset-4 transition hover:text-white hover:underline"
            >
              Explore the vendor demo
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
