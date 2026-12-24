import type { ReactNode } from "react";
import { SparkleField } from "./sparkle-field";

export function AuthPageShell({ children }: { children: ReactNode }) {
  return (
    <div className="auth-bg relative flex min-h-screen flex-col overflow-x-clip">
      <SparkleField className="z-0 hidden opacity-85 md:block" />
      <div className="pointer-events-none absolute -right-24 -top-24 z-0 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,oklch(0.91_0.105_82/0.5)_0%,transparent_68%)] blur-2xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 z-0 h-[22rem] w-[22rem] rounded-full bg-[radial-gradient(circle,oklch(0.95_0.062_86/0.45)_0%,transparent_70%)] blur-2xl" />
      <span className="fairy-float pointer-events-none absolute right-10 top-10 z-0 hidden select-none [--tilt:4deg] lg:block">
        <img src="/stickers/fairy.png" alt="" aria-hidden="true" className="w-20 rotate-3 drop-shadow-[0_8px_20px_oklch(0.78_0.13_82/0.6)]" />
      </span>
      <span className="fairy-float pointer-events-none absolute bottom-24 left-6 z-0 hidden select-none [animation-delay:-2.5s] [--tilt:-8deg] lg:block">
        <img src="/stickers/fairy-wings.png" alt="" aria-hidden="true" className="w-16 -rotate-12 opacity-80 drop-shadow-md" />
      </span>
      <img src="/stickers/pixie-dust.png" alt="" aria-hidden="true" className="pointer-events-none absolute right-32 top-24 z-0 hidden w-24 select-none opacity-85 lg:block" />
      <img src="/stickers/pixie-dust-bottle.png" alt="" aria-hidden="true" className="pointer-events-none absolute bottom-32 left-10 z-0 hidden w-14 rotate-6 select-none opacity-80 lg:block" />
      <img src="/stickers/botanical-sprig.png" alt="" aria-hidden="true" className="pointer-events-none absolute -left-8 -top-8 z-0 hidden w-44 rotate-6 select-none opacity-60 saturate-[0.85] sm:block" />

      <main className="relative z-10 flex flex-1 items-center">
        <div className="mx-auto grid w-full max-w-[1440px] items-center gap-8 px-6 py-12 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-0 lg:px-10 lg:py-16">
          <div className="hidden items-center justify-center lg:flex">
            <img
              src="/images/signin-page.png"
              alt="PrintQ laptop showing the order dashboard with books and a coffee cup"
              className="page-slide-enter w-full max-w-[600px] select-none object-contain saturate-[0.88] drop-shadow-[0_26px_44px_oklch(0.45_0.08_55/0.18)]"
            />
          </div>

          <div className="lg:border-l lg:border-border/60 lg:pl-10 xl:pl-16">
            <div className="page-slide-enter mx-auto w-full max-w-[600px]">{children}</div>
          </div>
        </div>
      </main>

      {/* Decorative waves along the bottom */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-28 overflow-hidden">
        <svg viewBox="0 0 1440 120" preserveAspectRatio="none" className="h-full w-full">
          <path
            d="M0,82 C240,18 430,118 720,70 C980,28 1180,102 1440,54 L1440,120 L0,120 Z"
            fill="oklch(0.91 0.05 80 / 0.55)"
          />
          <path
            d="M0,102 C320,58 560,124 880,86 C1120,56 1300,96 1440,82 L1440,120 L0,120 Z"
            fill="oklch(0.94 0.04 82 / 0.65)"
          />
        </svg>
      </div>
    </div>
  );
}
