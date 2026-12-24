interface SparkleSpec {
  src: string;
  className: string;
  delay: string;
  duration: string;
}

const SPARKLES: SparkleSpec[] = [
  { src: "/sparkles/sparkle1.png", className: "left-[5%] top-[10%] w-6", delay: "0s", duration: "3.4s" },
  { src: "/sparkles/sparkle2.png", className: "left-[13%] top-[30%] w-5", delay: "0.8s", duration: "2.9s" },
  { src: "/sparkles/sparkle3.png", className: "left-[8%] top-[58%] w-7", delay: "1.6s", duration: "3.8s" },
  { src: "/sparkles/sparkle4.png", className: "left-[4%] top-[82%] w-5", delay: "2.2s", duration: "3.1s" },
  { src: "/sparkles/sparkle5.png", className: "left-[19%] top-[16%] w-4", delay: "0.4s", duration: "2.7s" },
  { src: "/sparkles/sparkle1.png", className: "left-[24%] top-[70%] w-5", delay: "1.2s", duration: "3.6s" },
  { src: "/sparkles/sparkle2.png", className: "left-[32%] top-[8%] w-6", delay: "2.5s", duration: "3.2s" },
  { src: "/sparkles/sparkle3.png", className: "left-[38%] top-[44%] w-5", delay: "0.6s", duration: "2.8s" },
  { src: "/sparkles/sparkle4.png", className: "left-[44%] top-[86%] w-6", delay: "1.8s", duration: "3.7s" },
  { src: "/sparkles/sparkle5.png", className: "left-[50%] top-[18%] w-7", delay: "0.3s", duration: "3.3s" },
  { src: "/sparkles/sparkle1.png", className: "left-[56%] top-[62%] w-4", delay: "2.1s", duration: "2.6s" },
  { src: "/sparkles/sparkle2.png", className: "left-[62%] top-[34%] w-6", delay: "1.1s", duration: "3.5s" },
  { src: "/sparkles/sparkle3.png", className: "left-[68%] top-[8%] w-5", delay: "2.7s", duration: "3.9s" },
  { src: "/sparkles/sparkle4.png", className: "left-[74%] top-[52%] w-7", delay: "0.9s", duration: "3s" },
  { src: "/sparkles/sparkle5.png", className: "left-[80%] top-[24%] w-5", delay: "1.5s", duration: "2.7s" },
  { src: "/sparkles/sparkle1.png", className: "left-[86%] top-[70%] w-6", delay: "2.3s", duration: "3.6s" },
  { src: "/sparkles/sparkle2.png", className: "left-[92%] top-[12%] w-5", delay: "0.5s", duration: "3.1s" },
  { src: "/sparkles/sparkle3.png", className: "left-[94%] top-[44%] w-6", delay: "1.7s", duration: "3.8s" },
  { src: "/sparkles/sparkle4.png", className: "left-[88%] top-[88%] w-5", delay: "2.4s", duration: "2.9s" },
  { src: "/sparkles/sparkle5.png", className: "left-[28%] top-[36%] w-4", delay: "0.2s", duration: "3.4s" },
  { src: "/sparkles/sparkle2.png", className: "left-[60%] top-[80%] w-5", delay: "1.4s", duration: "3.2s" },
  { src: "/sparkles/sparkle4.png", className: "left-[41%] top-[60%] w-4", delay: "2.6s", duration: "2.8s" },
  { src: "/sparkles/sparkle1.png", className: "left-[16%] top-[46%] w-3", delay: "1.9s", duration: "3.1s" },
  { src: "/sparkles/sparkle3.png", className: "left-[52%] top-[40%] w-3", delay: "0.7s", duration: "2.9s" },
  { src: "/sparkles/sparkle5.png", className: "left-[72%] top-[76%] w-4", delay: "2.9s", duration: "3.5s" },
  { src: "/stars/star1.png", className: "left-[11%] top-[7%] w-8 sm:w-10", delay: "0.6s", duration: "3.8s" },
  { src: "/stars/star2.png", className: "left-[35%] top-[24%] w-6 sm:w-8", delay: "1.3s", duration: "3.2s" },
  { src: "/stars/star3.png", className: "left-[66%] top-[16%] w-7 sm:w-9", delay: "2s", duration: "3.6s" },
  { src: "/stars/star4.png", className: "left-[90%] top-[32%] w-6 sm:w-8", delay: "0.9s", duration: "2.8s" },
  { src: "/stars/star5.png", className: "left-[6%] top-[72%] w-7 sm:w-9", delay: "1.6s", duration: "3.4s" },
  { src: "/stars/star6.png", className: "left-[46%] top-[70%] w-8 sm:w-10", delay: "2.4s", duration: "3s" },
  { src: "/stars/star2.png", className: "left-[82%] top-[58%] w-6 sm:w-7", delay: "0.3s", duration: "3.7s" },
  { src: "/stars/star4.png", className: "left-[26%] top-[54%] w-5 sm:w-7", delay: "1.1s", duration: "3.3s" },
];

/**
 * Many twinkling sparkles (dimming/brightening) from docs/assets/dashboard/sparkle1..5
 * plus star stickers from PrintQ_Golden_Stickers/stars.
 */
export function SparkleField({ className = "" }: { className?: string }) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 select-none overflow-hidden ${className}`}
    >
      {SPARKLES.map((sparkle, i) => (
        <img
          key={i}
          src={sparkle.src}
          alt=""
          draggable={false}
          className={`star-twinkle absolute opacity-90 saturate-[0.92] ${sparkle.className}`}
          style={{ animationDelay: sparkle.delay, animationDuration: sparkle.duration }}
        />
      ))}
    </div>
  );
}
