"use client";

import { useEffect, useState } from "react";

const WORKFLOW_SLIDES = [
  {
    src: "/images/workflow/upload-1.gif",
    heading: "Upload",
    alt: "PrintQ upload screen beside a printer",
    text: "Upload your PDF, DOCX or PPTX files from anywhere and they jump straight into your PrintQ queue.",
  },
  {
    src: "/images/workflow/customize-2.gif",
    heading: "Customize",
    alt: "PrintQ customization screen beside a printer",
    text: "Pick your colour, sides, copies and page range while the price updates live as you choose.",
  },
  {
    src: "/images/workflow/order-history.gif",
    heading: "Order History",
    alt: "PrintQ order history screen beside a printer",
    text: "Every order lands in your history with its live status, so you always know what is in the queue.",
  },
  {
    src: "/images/workflow/progress-4.gif",
    heading: "Printing",
    alt: "PrintQ printing progress screen beside a printer",
    text: "Watch your job move from approved to printing in real time as the campus shop runs it.",
  },
  {
    src: "/images/workflow/collect-notification-5.gif",
    heading: "Collect",
    alt: "PrintQ ready-to-collect notification beside a printer",
    text: "Get notified the moment your prints are ready and collect them at the counter with your token.",
  },
];

const SLIDE_INTERVAL_MS = 4500;

export function WorkflowSection() {
  const [active, setActive] = useState(0);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActive((current) => (current + 1) % WORKFLOW_SLIDES.length);
    }, SLIDE_INTERVAL_MS);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <section
      id="how-it-works"
      className="relative flex min-h-screen w-full scroll-mt-24 flex-col items-center justify-center overflow-hidden bg-[#14151A] px-4 py-16 text-[#F6F6F2] sm:px-8 lg:px-12"
    >
      <div className="pointer-events-none absolute -left-24 top-1/4 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(0,166,214,0.16)_0%,transparent_70%)] blur-2xl" />
      <div className="pointer-events-none absolute -right-24 bottom-0 h-[26rem] w-[26rem] rounded-full bg-[radial-gradient(circle,rgba(242,184,75,0.12)_0%,transparent_70%)] blur-2xl" />

      <div className="relative z-10 flex w-full max-w-4xl flex-col items-center text-center">
        <span className="text-[11px] font-bold uppercase tracking-[0.24em] text-[#00A6D6]">
          How it works
        </span>
        <h2 className="mt-4 max-w-3xl font-serif text-3xl font-bold leading-tight tracking-tight sm:text-5xl">
          From upload to collection,{" "}
          <em className="italic text-[#00A6D6]">without the queue.</em>
        </h2>

        <div className="relative mt-7 flex h-11 w-full items-center justify-center sm:mt-8 sm:h-12">
          {WORKFLOW_SLIDES.map((slide, index) => (
            <h3
              key={slide.src}
              aria-hidden={index !== active}
              className={`absolute inline-flex h-11 w-[12.5rem] items-center justify-center rounded-[2px] bg-[#00A6D6] px-6 font-sans text-sm font-bold uppercase tracking-[0.14em] text-primary-foreground shadow-[0_8px_24px_-12px_rgba(0,166,214,0.8)] transition-all duration-700 ease-out sm:h-12 sm:w-[14rem] sm:text-base ${
                index === active
                  ? "scale-100 opacity-100"
                  : "pointer-events-none scale-95 opacity-0"
              }`}
            >
              {slide.heading}
            </h3>
          ))}
        </div>

        <div className="relative mt-4 h-[min(70vw,300px)] w-[min(70vw,300px)] sm:mt-5 sm:h-[340px] sm:w-[340px]">
          {WORKFLOW_SLIDES.map((slide, index) => (
            <img
              key={slide.src}
              src={slide.src}
              alt={slide.alt}
              aria-hidden={index !== active}
              draggable={false}
              className={`absolute inset-0 h-full w-full select-none object-contain transition-all duration-700 ease-out ${
                index === active ? "scale-100 opacity-100" : "scale-95 opacity-0"
              }`}
            />
          ))}
        </div>

        <div className="mt-6 flex min-h-[4.5rem] max-w-2xl items-start justify-center sm:mt-8 sm:min-h-[3.5rem]">
          <p key={active} className="page-transition text-base leading-relaxed text-[#F6F6F2]/85 sm:text-lg">
            {WORKFLOW_SLIDES[active].text}
          </p>
        </div>

        <div className="mt-5 flex items-center gap-2">
          {WORKFLOW_SLIDES.map((slide, index) => (
            <button
              key={slide.src}
              type="button"
              onClick={() => setActive(index)}
              aria-label={`Show ${slide.heading}`}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                index === active ? "w-7 bg-[#00A6D6]" : "w-2.5 bg-[#F6F6F2]/30 hover:bg-[#F6F6F2]/50"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
