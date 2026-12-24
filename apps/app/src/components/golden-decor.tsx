"use client";

import { usePathname } from "next/navigation";
import { SparkleField } from "./sparkle-field";

interface Decor {
  src: string;
  className: string;
}

interface Scene {
  topRight: Decor[];
  bottomLeft: Decor[];
  bottomRight: Decor[];
}

const SPRIG_TOP_RIGHT: Decor = {
  src: "/stickers/botanical-sprig.png",
  className: "hidden -right-8 -top-6 w-48 -scale-x-100 rotate-6 opacity-85 sm:block lg:w-56",
};

const SPRIG_SMALL: Decor = {
  src: "/stickers/botanical-sprig.png",
  className: "hidden -scale-x-100 rotate-12 opacity-75 lg:block",
};

const STUDENT_DASHBOARD: Scene = {
  topRight: [
    SPRIG_TOP_RIGHT,
    {
      src: "/stickers/fairy.png",
      className:
        "hidden right-6 top-8 w-20 drop-shadow-[0_6px_14px_oklch(0.75_0.13_80/0.45)] sm:block lg:right-12 lg:top-10 lg:w-24",
    },
    { src: "/stickers/pixie-dust.png", className: "hidden right-28 top-24 w-24 opacity-90 lg:block" },
  ],
  bottomLeft: [
    {
      src: "/stickers/bunny-laptop.png",
      className: "hidden -left-2 bottom-4 w-44 drop-shadow-md md:block lg:w-56",
    },
  ],
  bottomRight: [
    { src: "/stickers/paper-stack.png", className: "hidden -right-2 bottom-5 w-44 drop-shadow-md lg:block" },
    { ...SPRIG_SMALL, className: `${SPRIG_SMALL.className} right-28 bottom-28 w-28` },
    { src: "/stickers/pixie-dust.png", className: "hidden right-36 bottom-14 w-20 opacity-80 lg:block" },
  ],
};

const NEW_ORDER: Scene = {
  topRight: [
    { src: "/stickers/paper-plane.png", className: "hidden right-6 top-8 w-28 -rotate-6 drop-shadow-md sm:block lg:right-10 lg:w-32" },
    { src: "/stickers/pixie-dust.png", className: "hidden right-32 top-20 w-24 opacity-90 lg:block" },
  ],
  bottomLeft: [
    { src: "/stickers/checklist.png", className: "hidden left-2 bottom-4 w-36 rotate-3 drop-shadow-md lg:block" },
  ],
  bottomRight: [
    { src: "/stickers/open-book.png", className: "hidden -right-2 bottom-5 w-44 drop-shadow-md lg:block" },
    { src: "/stickers/botanical-sprig.png", className: "hidden right-32 bottom-28 w-24 -scale-x-100 rotate-12 opacity-75 lg:block" },
  ],
};

const STUDENT_ORDERS: Scene = {
  topRight: [
    { src: "/stickers/hourglass.png", className: "hidden right-8 top-8 w-20 -rotate-3 drop-shadow-md sm:block lg:w-24" },
    { src: "/stickers/pixie-dust.png", className: "hidden right-28 top-24 w-24 opacity-90 lg:block" },
  ],
  bottomLeft: [{ src: "/stickers/books.png", className: "hidden -left-2 bottom-4 w-44 drop-shadow-md lg:block" }],
  bottomRight: [
    { src: "/stickers/envelope.png", className: "hidden -right-2 bottom-6 w-36 drop-shadow-md lg:block" },
    { ...SPRIG_SMALL, className: `${SPRIG_SMALL.className} right-24 bottom-28 w-24` },
  ],
};

const STUDENT_ORDER_DETAIL: Scene = {
  topRight: [
    { src: "/stickers/flower-lamp.png", className: "hidden right-8 top-8 w-24 drop-shadow-md sm:block lg:w-28" },
    { src: "/stickers/pixie-dust.png", className: "hidden right-32 top-24 w-20 opacity-90 lg:block" },
  ],
  bottomLeft: [{ src: "/stickers/paper-stack.png", className: "hidden -left-2 bottom-5 w-40 drop-shadow-md lg:block" }],
  bottomRight: [
    { src: "/stickers/envelope.png", className: "hidden -right-2 bottom-6 w-36 drop-shadow-md lg:block" },
    { src: "/stickers/botanical-sprig.png", className: "hidden right-28 bottom-28 w-24 -scale-x-100 rotate-12 opacity-75 lg:block" },
  ],
};

const PROFILE: Scene = {
  topRight: [
    { src: "/stickers/fairy-wings.png", className: "hidden right-6 top-8 w-24 drop-shadow-md sm:block lg:right-10 lg:w-28" },
    { src: "/stickers/pixie-dust-bottle.png", className: "hidden right-32 top-20 w-20 opacity-90 lg:block" },
  ],
  bottomLeft: [{ src: "/stickers/laptop.png", className: "hidden -left-2 bottom-4 w-44 drop-shadow-md lg:block" }],
  bottomRight: [
    { src: "/stickers/books.png", className: "hidden -right-2 bottom-4 w-40 drop-shadow-md lg:block" },
    { src: "/stickers/botanical-sprig.png", className: "hidden right-32 bottom-24 w-24 -scale-x-100 rotate-12 opacity-75 lg:block" },
  ],
};

const SETTINGS: Scene = {
  topRight: [
    { src: "/stickers/magic-wand.png", className: "hidden right-8 top-6 w-20 -rotate-12 drop-shadow-md sm:block lg:w-24" },
    { src: "/stickers/pixie-dust.png", className: "hidden right-28 top-24 w-24 opacity-90 lg:block" },
  ],
  bottomLeft: [{ src: "/stickers/lantern.png", className: "hidden left-0 bottom-4 w-36 drop-shadow-md lg:block" }],
  bottomRight: [
    { src: "/stickers/coffee.png", className: "hidden -right-2 bottom-5 w-32 drop-shadow-md lg:block" },
    { src: "/stickers/botanical-sprig.png", className: "hidden right-28 bottom-28 w-24 -scale-x-100 rotate-12 opacity-75 lg:block" },
  ],
};

const VENDOR_DASHBOARD: Scene = {
  topRight: [
    { src: "/stickers/flying-documents.png", className: "hidden right-6 top-6 w-36 drop-shadow-md sm:block lg:right-10 lg:w-44" },
    { src: "/stickers/pixie-dust.png", className: "hidden right-40 top-28 w-20 opacity-90 lg:block" },
  ],
  bottomLeft: [{ src: "/stickers/laptop.png", className: "hidden -left-2 bottom-4 w-44 drop-shadow-md lg:block" }],
  bottomRight: [
    { src: "/stickers/checklist.png", className: "hidden -right-2 bottom-5 w-36 drop-shadow-md lg:block" },
    { src: "/stickers/botanical-sprig.png", className: "hidden right-32 bottom-28 w-24 -scale-x-100 rotate-12 opacity-75 lg:block" },
  ],
};

const VENDOR_ORDERS: Scene = {
  topRight: [
    { src: "/stickers/hourglass.png", className: "hidden right-8 top-8 w-20 -rotate-3 drop-shadow-md sm:block lg:w-24" },
    { src: "/stickers/pixie-dust.png", className: "hidden right-28 top-24 w-20 opacity-90 lg:block" },
  ],
  bottomLeft: [{ src: "/stickers/open-book.png", className: "hidden -left-2 bottom-4 w-44 drop-shadow-md lg:block" }],
  bottomRight: [
    { src: "/stickers/envelope.png", className: "hidden -right-2 bottom-6 w-36 drop-shadow-md lg:block" },
    { src: "/stickers/botanical-sprig.png", className: "hidden right-28 bottom-28 w-24 -scale-x-100 rotate-12 opacity-75 lg:block" },
  ],
};

const VENDOR_ORDER_DETAIL: Scene = {
  topRight: [
    { src: "/stickers/magic-wand.png", className: "hidden right-8 top-6 w-20 -rotate-12 drop-shadow-md sm:block lg:w-24" },
    { src: "/stickers/fairy-wings.png", className: "hidden right-32 top-24 w-24 opacity-90 lg:block" },
  ],
  bottomLeft: [{ src: "/stickers/coffee.png", className: "hidden -left-2 bottom-5 w-32 drop-shadow-md lg:block" }],
  bottomRight: [
    { src: "/stickers/flying-documents.png", className: "hidden -right-2 bottom-5 w-40 drop-shadow-md lg:block" },
    { src: "/stickers/botanical-sprig.png", className: "hidden right-32 bottom-28 w-24 -scale-x-100 rotate-12 opacity-75 lg:block" },
  ],
};

function resolveScene(pathname: string): Scene {
  if (pathname === "/student") return STUDENT_DASHBOARD;
  if (pathname === "/student/new") return NEW_ORDER;
  if (pathname === "/student/orders") return STUDENT_ORDERS;
  if (pathname.startsWith("/student/orders/")) return STUDENT_ORDER_DETAIL;
  if (pathname.startsWith("/student/profile")) return PROFILE;
  if (pathname.startsWith("/student/settings")) return SETTINGS;
  if (pathname === "/vendor") return VENDOR_DASHBOARD;
  if (pathname === "/vendor/orders") return VENDOR_ORDERS;
  if (pathname.startsWith("/vendor/orders/")) return VENDOR_ORDER_DETAIL;
  if (pathname.startsWith("/vendor/profile")) return PROFILE;
  if (pathname.startsWith("/vendor/settings")) return SETTINGS;
  return STUDENT_DASHBOARD;
}

/**
 * Golden Fairy portal backdrop.
 * Route-aware sticker scenes: printer top-left after the sidebar on every page,
 * bunny-laptop bottom-left on the student dashboard, and different sticker
 * combinations for each page. Includes twinkling background stars and the wooden desk strip.
 */
export function GoldenDecor() {
  const pathname = usePathname();
  const scene = resolveScene(pathname);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
    >
      {/* Warm fairy glow blobs */}
      <div className="absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,oklch(0.91_0.105_82/0.55)_0%,transparent_68%)] blur-2xl" />
      <div className="absolute -left-28 top-1/4 h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle,oklch(0.95_0.062_86/0.5)_0%,transparent_70%)] blur-2xl" />
      <div className="absolute bottom-0 right-1/4 h-[22rem] w-[22rem] rounded-full bg-[radial-gradient(circle,oklch(0.92_0.085_80/0.45)_0%,transparent_70%)] blur-2xl" />
      <div className="absolute left-1/3 top-1/2 h-[18rem] w-[18rem] rounded-full bg-[radial-gradient(circle,oklch(0.96_0.045_86/0.45)_0%,transparent_72%)] blur-2xl" />

      {/* Golden fairy ribbons sweeping across the corners */}
      <svg
        className="absolute -right-14 -top-12 hidden h-[34rem] w-[46rem] opacity-80 lg:block"
        viewBox="0 0 680 520"
        fill="none"
      >
        <defs>
          <linearGradient id="fairyRibbonA" x1="0" y1="0" x2="680" y2="520" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f5d78c" stopOpacity="0" />
            <stop offset="0.35" stopColor="#e9bd67" stopOpacity="0.55" />
            <stop offset="0.7" stopColor="#f7e3a8" stopOpacity="0.7" />
            <stop offset="1" stopColor="#f5d78c" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M30 390C180 260 320 390 470 240C560 160 630 100 675 30"
          stroke="url(#fairyRibbonA)"
          strokeWidth="3.5"
          strokeLinecap="round"
        />
        <path
          d="M0 450C190 340 340 420 510 300C600 235 650 190 690 120"
          stroke="url(#fairyRibbonA)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.65"
        />
      </svg>
      <svg
        className="absolute -bottom-10 -left-16 hidden h-[26rem] w-[38rem] -scale-x-100 opacity-60 lg:block"
        viewBox="0 0 560 380"
        fill="none"
      >
        <defs>
          <linearGradient id="fairyRibbonB" x1="0" y1="0" x2="560" y2="380" gradientUnits="userSpaceOnUse">
            <stop stopColor="#f5d78c" stopOpacity="0" />
            <stop offset="0.4" stopColor="#e9bd67" stopOpacity="0.5" />
            <stop offset="0.75" stopColor="#f7e3a8" stopOpacity="0.65" />
            <stop offset="1" stopColor="#f5d78c" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M10 300C100 200 210 310 330 210C410 150 470 120 540 60"
          stroke="url(#fairyRibbonB)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        <path
          d="M30 340C120 250 240 340 360 240C430 185 490 160 545 110"
          stroke="url(#fairyRibbonB)"
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.6"
        />
      </svg>

      {/* Fairy core layer on every portal page */}
      <span className="fairy-float absolute right-8 top-4 z-[1] hidden [--tilt:4deg] lg:block">
        <img
          src="/stickers/fairy.png"
          alt=""
          draggable={false}
          className="w-24 rotate-3 select-none drop-shadow-[0_10px_24px_oklch(0.78_0.13_82/0.65)] xl:w-28"
        />
      </span>
      <img
        src="/stickers/pixie-dust.png"
        alt=""
        draggable={false}
        className="pointer-events-none absolute right-32 top-28 z-[1] hidden w-28 select-none opacity-90 lg:block"
      />
      <span className="fairy-float absolute left-[4%] top-[34%] z-[1] hidden [animation-delay:-2.5s] [--tilt:-8deg] xl:block">
        <img
          src="/stickers/fairy-wings.png"
          alt=""
          draggable={false}
          className="w-20 -rotate-12 select-none opacity-75 drop-shadow-md"
        />
      </span>
      <span className="fairy-float absolute left-[9%] bottom-[30%] z-[1] hidden [animation-delay:-4s] [--tilt:6deg] xl:block">
        <img
          src="/stickers/pixie-dust-bottle.png"
          alt=""
          draggable={false}
          className="w-16 rotate-6 select-none opacity-75 drop-shadow-md"
        />
      </span>
      <span className="fairy-float absolute right-[5%] top-[52%] z-[1] hidden [animation-delay:-1.2s] [--tilt:10deg] xl:block">
        <img
          src="/stickers/magic-wand.png"
          alt=""
          draggable={false}
          className="w-16 rotate-12 select-none opacity-70 drop-shadow-md"
        />
      </span>
      <span className="fairy-float absolute left-[38%] top-[4%] z-[1] hidden [animation-delay:-3.2s] [--tilt:-4deg] 2xl:block">
        <img
          src="/stickers/flower-lamp.png"
          alt=""
          draggable={false}
          className="w-16 select-none opacity-60 drop-shadow-md"
        />
      </span>

      {/* Top-left corner just after the sidebar: printer */}
      <img
        src="/stickers/printer.png"
        alt=""
        draggable={false}
        className="pointer-events-none absolute -left-3 top-2 hidden w-24 -rotate-6 select-none opacity-90 drop-shadow-md sm:block lg:w-28"
      />

      {scene.topRight.map((item, i) => (
        <img key={`tr-${item.src}-${i}`} src={item.src} alt="" draggable={false} className={`pointer-events-none absolute select-none ${item.className}`} />
      ))}

      {scene.bottomLeft.map((item, i) => (
        <img key={`bl-${item.src}-${i}`} src={item.src} alt="" draggable={false} className={`pointer-events-none absolute select-none ${item.className}`} />
      ))}

      {scene.bottomRight.map((item, i) => (
        <img key={`br-${item.src}-${i}`} src={item.src} alt="" draggable={false} className={`pointer-events-none absolute select-none ${item.className}`} />
      ))}

      {/* Big golden star accents */}
      <img
        src="/stars/star1.png"
        alt=""
        draggable={false}
        className="star-twinkle pointer-events-none absolute left-[30%] top-[10%] hidden w-10 select-none opacity-90 [animation-delay:-1s] lg:block"
      />
      <img
        src="/stars/star4.png"
        alt=""
        draggable={false}
        className="star-twinkle pointer-events-none absolute right-[18%] top-[40%] hidden w-9 select-none opacity-85 [animation-delay:-2.4s] lg:block"
      />
      <img
        src="/stars/star6.png"
        alt=""
        draggable={false}
        className="star-twinkle pointer-events-none absolute bottom-[28%] left-[12%] hidden w-9 select-none opacity-85 [animation-delay:-3.1s] lg:block"
      />
      <img
        src="/stars/star3.png"
        alt=""
        draggable={false}
        className="star-twinkle pointer-events-none absolute bottom-[18%] right-[26%] hidden w-10 select-none opacity-85 [animation-delay:-0.6s] lg:block"
      />

      {/* Many twinkling sparkles and star stickers (dimming and brightening) */}
      <SparkleField className="z-[1] hidden sm:block" />

      {/* Wooden desk strip along the bottom */}
      <div className="absolute inset-x-0 bottom-0 h-7 bg-gradient-to-b from-[var(--wood-1)] via-[var(--wood-2)] to-[var(--wood-2)] opacity-90" />
      <div className="absolute inset-x-0 bottom-7 h-px bg-amber-200/50" />
    </div>
  );
}
