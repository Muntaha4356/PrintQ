export const RATES = {
  bw: { single: 5, double: 4 },
  color: { single: 15, double: 12 },
} as const;

export type Sides = "single" | "double";

export interface PricingInput {
  color: boolean;
  sides: Sides;
  copies: number;
  pages: number;
}

export interface PriceBreakdown {
  ratePerPage: number;
  pages: number;
  copies: number;
  total: number;
  modeLabel: string;
  sidesLabel: string;
}

export function validatePricingInput(input: PricingInput): void {
  if (typeof input.color !== "boolean") throw new Error("color must be a boolean");
  if (input.sides !== "single" && input.sides !== "double") {
    throw new Error("sides must be 'single' or 'double'");
  }
  if (!Number.isInteger(input.copies) || input.copies < 1 || input.copies > 99) {
    throw new Error("copies must be an integer between 1 and 99");
  }
  if (!Number.isInteger(input.pages) || input.pages < 1 || input.pages > 2000) {
    throw new Error("pages must be an integer between 1 and 2000");
  }
}

export function calculatePrice(input: PricingInput): PriceBreakdown {
  validatePricingInput(input);
  const ratePerPage = input.color ? RATES.color[input.sides] : RATES.bw[input.sides];
  return {
    ratePerPage,
    pages: input.pages,
    copies: input.copies,
    total: ratePerPage * input.pages * input.copies,
    modeLabel: input.color ? "Colour" : "Black & White",
    sidesLabel: input.sides === "double" ? "Double-sided" : "Single-sided",
  };
}
