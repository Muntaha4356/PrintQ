"use client";

import { useEffect, useState } from "react";

const HERO_IMAGES = [
  {
    src: "/images/hero-section.png",
    alt: "PrintQ printer and laptop with pages flying along a cyan ribbon",
  },
  {
    src: "/images/image2.png",
    alt: "PrintQ phone showing a successful JazzCash payment beside a printer",
  },
];

const SLIDE_INTERVAL_MS = 4500;

export function HeroImageCarousel() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActive((current) => (current + 1) % HERO_IMAGES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <div className="relative mx-auto aspect-[3/2] w-full max-w-[820px] select-none lg:w-[112%] lg:max-w-none">
      {HERO_IMAGES.map((image, index) => (
        <img
          key={image.src}
          src={image.src}
          alt={image.alt}
          aria-hidden={index !== active}
          draggable={false}
          className={`absolute inset-0 h-full w-full select-none object-contain transition-all duration-700 ease-out ${
            index === active ? "scale-100 opacity-100" : "scale-95 opacity-0"
          }`}
        />
      ))}
    </div>
  );
}
