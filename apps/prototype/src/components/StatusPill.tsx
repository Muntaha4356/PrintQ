import type { OrderStatus } from "../lib/types";

export const STATUS_META: Record<
  OrderStatus,
  { label: string; pill: string; dot: string; ring: string }
> = {
  paid: {
    label: "Awaiting approval",
    pill: "bg-amber-50 text-amber-700 ring-amber-200",
    dot: "bg-amber-500",
    ring: "ring-amber-300",
  },
  approved: {
    label: "Queued for printer",
    pill: "bg-sky-50 text-sky-700 ring-sky-200",
    dot: "bg-sky-500",
    ring: "ring-sky-300",
  },
  printing: {
    label: "Printing",
    pill: "bg-indigo-50 text-indigo-700 ring-indigo-200",
    dot: "bg-indigo-500",
    ring: "ring-indigo-300",
  },
  completed: {
    label: "Completed",
    pill: "bg-emerald-50 text-emerald-700 ring-emerald-200",
    dot: "bg-emerald-500",
    ring: "ring-emerald-300",
  },
  rejected: {
    label: "Rejected",
    pill: "bg-rose-50 text-rose-700 ring-rose-200",
    dot: "bg-rose-500",
    ring: "ring-rose-300",
  },
};

export function StatusPill({ status }: { status: OrderStatus }) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium ring-1 ring-inset ${meta.pill}`}
    >
      <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
      {meta.label}
    </span>
  );
}
