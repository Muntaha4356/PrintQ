import { cn } from "@/lib/utils";

const SIZES = {
  xs: "h-8 w-8",
  sm: "h-9 w-9",
  md: "h-11 w-11",
  lg: "h-16 w-16",
  xl: "h-20 w-20",
  hero: "h-24 w-24",
} as const;

/**
 * Circular avatar with a warm brown backdrop (so transparent avatar art still has
 * a consistent brown background). Optionally falls back to initials.
 */
export function UserAvatar({
  src,
  alt = "Avatar",
  size = "md",
  initials,
  className,
}: {
  src?: string;
  alt?: string;
  size?: keyof typeof SIZES;
  initials?: string;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br from-primary via-[oklch(0.46_0.085_48)] to-[oklch(0.34_0.06_45)] shadow-gold ring-2 ring-card",
        SIZES[size],
        className,
      )}
    >
      {src ? (
        <img src={src} alt={alt} draggable={false} className="h-full w-full select-none object-cover" />
      ) : (
        <span className="font-serif text-sm font-bold text-primary-foreground">{initials ?? "?"}</span>
      )}
    </span>
  );
}
