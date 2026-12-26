"use client";

/**
 * Portal backdrop — soft cyan/desert-yellow glow blobs only.
 * Background lines, sparkles and desk strip were removed.
 */
export function GoldenDecor() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 select-none overflow-hidden"
    >
      {/* Cyan + desert-yellow glow blobs */}
      <div className="absolute -right-24 -top-24 h-[28rem] w-[28rem] rounded-full bg-[radial-gradient(circle,rgba(0,166,214,0.16)_0%,transparent_68%)] blur-2xl" />
      <div className="absolute -left-28 top-1/4 h-[24rem] w-[24rem] rounded-full bg-[radial-gradient(circle,rgba(242,184,75,0.18)_0%,transparent_70%)] blur-2xl" />
      <div className="absolute bottom-0 right-1/4 h-[22rem] w-[22rem] rounded-full bg-[radial-gradient(circle,rgba(0,166,214,0.12)_0%,transparent_70%)] blur-2xl" />
      <div className="absolute left-1/3 top-1/2 h-[18rem] w-[18rem] rounded-full bg-[radial-gradient(circle,rgba(242,184,75,0.12)_0%,transparent_72%)] blur-2xl" />
    </div>
  );
}
