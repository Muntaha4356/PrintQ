export const DELIVERY_LOCATIONS = {
  "tariq-hall": { name: "Tariq Hall", baseMinutes: 5 },
  "new-girls-hostel": { name: "New Girls Hostel", baseMinutes: 15 },
  "khateeja-hall": { name: "Khateeja Hall", baseMinutes: 15 },
  "computer-engineering": { name: "Computer Engineering Department", baseMinutes: 15 },
  "computer-science": { name: "Computer Science Department", baseMinutes: 15 },
} as const;

export type DeliveryLocationId = keyof typeof DELIVERY_LOCATIONS;

export function isDeliveryLocation(value: string | null | undefined): value is DeliveryLocationId {
  return Boolean(value && value in DELIVERY_LOCATIONS);
}

export function estimatePrintingMinutes(pages: number, copies: number): number {
  const totalPages = Math.max(1, pages) * Math.max(1, copies);
  return Math.max(1, Math.ceil(totalPages / 10));
}

export function estimateDeliveryMinutes(
  locationId: DeliveryLocationId,
  pages: number,
  copies: number,
  queueAhead = 0,
): { baseMinutes: number; printingMinutes: number; queueMinutes: number; totalMinutes: number } {
  const baseMinutes = DELIVERY_LOCATIONS[locationId].baseMinutes;
  const printingMinutes = estimatePrintingMinutes(pages, copies);
  const queueMinutes = Math.max(0, Math.floor(queueAhead)) * 2;
  return {
    baseMinutes,
    printingMinutes,
    queueMinutes,
    totalMinutes: baseMinutes + printingMinutes + queueMinutes,
  };
}
