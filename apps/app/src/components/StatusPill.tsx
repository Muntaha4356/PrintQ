import type { OrderStatus } from "@/lib/types";

export const STATUS_META: Record<
  OrderStatus,
  { label: string; pill: string; dot: string; ring: string }
> = {
  paid: {
    label: "Awaiting approval",
    pill: "bg-[#FBF0D2] text-[#14151A] ring-[#F2B84B]/50",
    dot: "bg-[#F2B84B]",
    ring: "ring-[#F2B84B]",
  },
  approved: {
    label: "Queued for printer",
    pill: "bg-[#E7F6FC] text-[#0A5570] ring-[#00A6D6]/35",
    dot: "bg-[#00A6D6]",
    ring: "ring-[#00A6D6]",
  },
  printing: {
    label: "Printing",
    pill: "bg-[#14151A] text-[#F6F6F2] ring-[#14151A]/30",
    dot: "bg-[#00A6D6]",
    ring: "ring-[#00A6D6]",
  },
  completed: {
    label: "Completed",
    pill: "bg-[#00A6D6] text-white ring-[#00A6D6]/40",
    dot: "bg-white",
    ring: "ring-[#00A6D6]",
  },
  rejected: {
    label: "Rejected",
    pill: "bg-rose-100 text-rose-600 ring-rose-300/70",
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
