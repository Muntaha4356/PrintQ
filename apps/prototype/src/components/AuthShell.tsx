import type { ReactNode } from "react";
import { Link } from "react-router-dom";
import { ArrowLeftIcon, CheckIcon, LogoIcon } from "./icons";

const PROMISES = [
  "PDF, DOCX and PPTX uploads",
  "Live price estimate before you pay",
  "Mock payments – no real money involved",
  "Track every order from approval to pickup",
];

export function AuthShell({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto max-w-4xl">
      <Link
        to="/"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 transition hover:text-slate-800"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to home
      </Link>

      <div className="mt-4 grid overflow-hidden rounded-3xl border border-slate-200 bg-white lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-slate-900 p-8 text-white lg:flex">
          <div className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-indigo-500/25 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-sky-500/15 blur-3xl" />
          <div className="relative">
            <span className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-slate-900">
                <LogoIcon className="h-5 w-5" />
              </span>
              <span className="text-lg font-semibold tracking-tight">PrintQ</span>
            </span>
            <h2 className="mt-10 text-2xl font-semibold leading-snug tracking-tight">
              Campus printing,
              <br />
              <span className="text-indigo-300">without the queue.</span>
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-slate-300">
              Upload, pay and track your print orders – approved by the campus print shop and sent
              straight to the printer.
            </p>
            <ul className="mt-8 space-y-3">
              {PROMISES.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm text-slate-300">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <p className="relative mt-10 text-xs text-slate-500">
            Prototype demo · mock payments · no real money is charged
          </p>
        </aside>

        <div className="p-6 sm:p-8 lg:p-10">{children}</div>
      </div>
    </div>
  );
}
