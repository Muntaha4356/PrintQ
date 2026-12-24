import type { PrintOptions } from "./types";

export const RATES = {
  bw: { single: 5, double: 4 },
  color: { single: 15, double: 12 },
} as const;

export interface PriceBreakdown {
  ratePerPage: number;
  pages: number;
  copies: number;
  total: number;
  modeLabel: string;
  sidesLabel: string;
}

export function computePrice(options: Pick<PrintOptions, "color" | "sides" | "copies" | "pages">): number {
  const rate = options.color ? RATES.color[options.sides] : RATES.bw[options.sides];
  const pages = Math.max(0, Math.floor(options.pages));
  const copies = Math.max(1, Math.floor(options.copies));
  return rate * pages * copies;
}

export function priceBreakdown(options: PrintOptions): PriceBreakdown {
  const ratePerPage = options.color ? RATES.color[options.sides] : RATES.bw[options.sides];
  return {
    ratePerPage,
    pages: options.pages,
    copies: options.copies,
    total: computePrice(options),
    modeLabel: options.color ? "Colour" : "Black & White",
    sidesLabel: options.sides === "double" ? "Double-sided" : "Single-sided",
  };
}
