import type { ReactNode } from "react";

export function AuthPageShell({
  children,
  imageSrc = "/images/signin-page.png",
  imageAlt = "PrintQ laptop showing the order dashboard with books and a coffee cup",
}: {
  children: ReactNode;
  imageSrc?: string;
  imageAlt?: string;
}) {
  return (
    <div className="auth-bg relative flex min-h-screen flex-col overflow-x-clip">
      <div className="pointer-events-none absolute -right-24 -top-24 z-0 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(0,166,214,0.16)_0%,transparent_68%)] blur-2xl" />
      <div className="pointer-events-none absolute -left-24 bottom-0 z-0 h-[22rem] w-[22rem] rounded-full bg-[radial-gradient(circle,rgba(242,184,75,0.18)_0%,transparent_70%)] blur-2xl" />

      <main className="relative z-10 flex flex-1 items-center">
        <div className="mx-auto grid w-full max-w-[1440px] items-center gap-8 px-6 py-12 sm:px-8 lg:grid-cols-[1.02fr_0.98fr] lg:gap-0 lg:px-10 lg:py-16">
          <div className="hidden items-center justify-center lg:flex">
            <img
              src={imageSrc}
              alt={imageAlt}
              className="page-slide-enter w-full max-w-[600px] select-none object-contain saturate-[0.88] drop-shadow-[0_26px_44px_rgba(20,21,26,0.18)]"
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
            fill="rgba(0,166,214,0.10)"
          />
          <path
            d="M0,102 C320,58 560,124 880,86 C1120,56 1300,96 1440,82 L1440,120 L0,120 Z"
            fill="rgba(242,184,75,0.14)"
          />
        </svg>
      </div>
    </div>
  );
}
