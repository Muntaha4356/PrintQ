import type { HTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** Path to a sticker (e.g. "/stickers/coffee.png") shown inside the card corner. */
  sticker?: string;
  /** Extra classes to position/size the sticker. */
  stickerClassName?: string;
}

export function Card({
  className,
  sticker,
  stickerClassName,
  children,
  ...props
}: CardProps) {
  return (
    <div
      className={cn(
        "relative rounded-2xl border border-border bg-card text-card-foreground shadow-card",
        sticker && "[&>*:not([data-sticker])]:relative [&>*:not([data-sticker])]:z-10",
        className,
      )}
      {...props}
    >
      {sticker && (
        <img
          data-sticker="true"
          src={sticker}
          alt=""
          aria-hidden="true"
          draggable={false}
          className={cn(
            "pointer-events-none absolute bottom-2 right-2 z-0 w-14 select-none opacity-80",
            stickerClassName,
          )}
        />
      )}
      {children}
    </div>
  );
}
