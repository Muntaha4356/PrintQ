import type { Order } from "./types";

export const DELIVERY_LOCATIONS = [
  { id: "tariq-hall", name: "Tariq Hall", baseMinutes: 5 },
  { id: "new-girls-hostel", name: "New Girls Hostel", baseMinutes: 15 },
  { id: "khateeja-hall", name: "Khateeja Hall", baseMinutes: 15 },
  { id: "computer-engineering", name: "Computer Engineering Department", baseMinutes: 15 },
  { id: "computer-science", name: "Computer Science Department", baseMinutes: 15 },
] as const;

export type DeliveryLocationId = (typeof DELIVERY_LOCATIONS)[number]["id"];

export interface DeliveryEstimate {
  baseMinutes: number;
  printingMinutes: number;
  queueMinutes: number;
  totalMinutes: number;
}

export function getDeliveryLocation(id?: string | null) {
  if (!id) return undefined;
  return DELIVERY_LOCATIONS.find((location) => location.id === id);
}

export function estimatePrintingMinutes(pages: number, copies: number): number {
  const totalPages = Math.max(1, pages) * Math.max(1, copies);
  // Keep in sync with apps/api/src/common/delivery.ts.
  return Math.max(1, Math.ceil(totalPages / 10));
}

export function estimateDeliveryMinutes(
  locationId: string | null | undefined,
  pages: number,
  copies: number,
  queueAhead = 0,
): DeliveryEstimate | null {
  const location = getDeliveryLocation(locationId);
  if (!location) return null;
  const baseMinutes = location.baseMinutes;
  const printingMinutes = estimatePrintingMinutes(pages, copies);
  const queueMinutes = Math.max(0, Math.floor(queueAhead)) * 2;
  return {
    baseMinutes,
    printingMinutes,
    queueMinutes,
    totalMinutes: baseMinutes + printingMinutes + queueMinutes,
  };
}

export function formatDeliveryEstimate(minutes: number): string {
  if (minutes < 60) return `~${minutes} min`;
  const hours = Math.floor(minutes / 60);
  const remainder = minutes % 60;
  return remainder > 0 ? `~${hours} hr ${remainder} min` : `~${hours} hr`;
}

export function resolveOrderDelivery(
  order: Pick<Order, "deliveryLocation" | "estimatedMinutes" | "options">,
): { location: ReturnType<typeof getDeliveryLocation>; estimatedMinutes?: number } {
  const location = getDeliveryLocation(order.deliveryLocation);
  if (!location) return { location: undefined, estimatedMinutes: undefined };
  if (typeof order.estimatedMinutes === "number") {
    return { location, estimatedMinutes: order.estimatedMinutes };
  }
  const fallback = estimateDeliveryMinutes(
    location.id,
    order.options.pages,
    order.options.copies,
    0,
  );
  return { location, estimatedMinutes: fallback?.totalMinutes };
}

interface StoredOrderMeta {
  deliveryLocation: string;
  estimatedMinutes?: number;
}

const ORDER_META_KEY = "printq-order-delivery-meta";

function readOrderMetaMap(): Record<string, StoredOrderMeta> {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(ORDER_META_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, StoredOrderMeta>;
    return parsed && typeof parsed === "object" ? parsed : {};
  } catch {
    return {};
  }
}

/**
 * The currently deployed API does not expose delivery fields yet. Keep a
 * browser-side fallback so the student's chosen location and estimate survive
 * reloads until the backend is updated; the local NestJS backend already
 * persists both columns.
 */
export function saveOrderMeta(orderId: string, meta: StoredOrderMeta): void {
  if (typeof window === "undefined") return;
  try {
    const current = readOrderMetaMap();
    current[orderId] = meta;
    window.localStorage.setItem(ORDER_META_KEY, JSON.stringify(current));
  } catch {
    // Storage unavailable – the fallback just won't survive a reload.
  }
}

export function getOrderMeta(orderId: string): StoredOrderMeta | undefined {
  return readOrderMetaMap()[orderId];
}

export function withStoredDeliveryMeta(order: Order): Order {
  if (order.deliveryLocation && typeof order.estimatedMinutes === "number") return order;
  const meta = getOrderMeta(order.id);
  if (!meta) return order;
  return {
    ...order,
    deliveryLocation: order.deliveryLocation ?? meta.deliveryLocation,
    estimatedMinutes: order.estimatedMinutes ?? meta.estimatedMinutes,
  };
}
