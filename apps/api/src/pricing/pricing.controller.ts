import {
  BadRequestException,
  Body,
  Controller,
  Get,
  Post,
} from "@nestjs/common";
import { calculatePrice, RATES, type PricingInput, type Sides } from "../common/pricing";

interface QuoteBody {
  pages?: number | string;
  color?: boolean;
  sides?: string;
  copies?: number | string;
}

@Controller("pricing")
export class PricingController {
  @Get("rates")
  rates() {
    return { currency: "PKR", rates: RATES };
  }

  @Post("quote")
  quote(@Body() body: QuoteBody) {
    try {
      const input: PricingInput = {
        pages: Number(body?.pages),
        color: Boolean(body?.color),
        sides: (body?.sides === "double" ? "double" : "single") as Sides,
        copies: Number(body?.copies ?? 1),
      };
      if (body?.sides !== "single" && body?.sides !== "double") {
        throw new Error("sides must be 'single' or 'double'");
      }
      if (!Number.isFinite(input.pages) || !Number.isFinite(input.copies)) {
        throw new Error("pages and copies must be numbers");
      }
      return calculatePrice(input);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "Invalid pricing input");
    }
  }
}
