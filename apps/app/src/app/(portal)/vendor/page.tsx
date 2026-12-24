"use client";

import { useState, type ComponentType } from "react";
import Link from "next/link";
import { FormatBadge } from "@/components/FormatBadge";
import { StatusPill } from "@/components/StatusPill";
import { Card } from "@/components/ui/card";
import { CheckIcon, ChevronRightIcon, FileIcon, LogoIcon, ShieldIcon } from "@/components/icons";
import { formatPKR, formatPresetOptions, timeAgo } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { OrderStatus } from "@/lib/types";

type Filter = "all" | OrderStatus;

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: "all", label: "All" },
  { key: "paid", label: "Awaiting approval" },
  { key: "approved", label: "Queued" },
  { key: "printing", label: "Printing" },
  { key: "completed", label: "Completed" },
  { key: "rejected", label: "Rejected" },
];

function StatBox({
  icon: Icon,
  label,
  value,
  hint,
  sticker,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: number;
  hint: string;
  sticker: string;
}) {
  return (
    <Card
      className="flex items-center gap-4 rounded-2xl p-5"
      sticker={sticker}
      stickerClassName="bottom-2 right-2 w-14 opacity-80"
    >
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-secondary to-accent/70 text-primary shadow-xs ring-1 ring-inset ring-border">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-xs font-medium text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-2xl font-bold tracking-tight text-foreground">{value}</p>
        <p className="mt-0.5 text-xs text-muted-foreground">{hint}</p>
      </div>
    </Card>
  );
}

export default function VendorDashboardPage() {
  const { state, vendor } = useStore();
  const [filter, setFilter] = useState<Filter>("paid");

  const orders = [...state.orders].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  const counts: Record<OrderStatus, number> = {
    paid: orders.filter((o) => o.status === "paid").length,
    approved: orders.filter((o) => o.status === "approved").length,
    printing: orders.filter((o) => o.status === "printing").length,
    completed: orders.filter((o) => o.status === "completed").length,
    rejected: orders.filter((o) => o.status === "rejected").length,
  };

  const visible = filter === "all" ? orders : orders.filter((o) => o.status === filter);

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-primary">Vendor dashboard</p>
          <h1 className="mt-1 font-serif text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
            {vendor.shopName}
          </h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            Review paid orders, approve print jobs and monitor the Print Agent.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted-foreground shadow-xs sm:self-auto">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Print Agent connected · {vendor.printerName ?? "Default printer"}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatBox icon={FileIcon} sticker="/stickers/checklist.png" label="Awaiting approval" value={counts.paid} hint="Paid – needs review" />
        <StatBox icon={ShieldIcon} sticker="/stickers/paper-plane.png" label="Queued for printer" value={counts.approved} hint="Sent to Print Agent" />
        <StatBox icon={LogoIcon} sticker="/stickers/printer.png" label="Printing" value={counts.printing} hint="In progress now" />
        <StatBox icon={CheckIcon} sticker="/stickers/fairy-wings.png" label="Completed" value={counts.completed} hint="Ready for pickup" />
      </div>

      <section>
        <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-secondary/60 p-1 text-sm font-medium">
          {FILTERS.map((f) => {
            const active = filter === f.key;
            const count = f.key === "all" ? orders.length : counts[f.key];
            return (
              <button
                key={f.key}
                type="button"
                onClick={() => setFilter(f.key)}
                className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 transition ${
                  active
                    ? "bg-card text-foreground shadow-sm"
                    : "text-muted-foreground hover:text-foreground"
                }`}
              >
                {f.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                    active ? "bg-secondary text-secondary-foreground" : "bg-card/70 text-muted-foreground"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {visible.length === 0 ? (
          <div className="relative rounded-2xl border border-dashed border-border bg-card p-10 text-center shadow-card">
            <img
              src="/stickers/open-book.png"
              alt=""
              aria-hidden="true"
              draggable={false}
              className="pointer-events-none absolute bottom-3 right-3 w-20 select-none opacity-70"
            />
            <p className="text-sm font-medium text-foreground">No orders in this view</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Pick another filter to see the rest of the orders.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visible.map((order, index) => {
              const student = state.students.find((s) => s.id === order.studentId);
              return (
                <Link
                  key={order.id}
                  href={`/vendor/orders/${order.id}`}
                  className="relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-card transition hover:-translate-y-px hover:border-primary/30 hover:shadow-gold sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <img
                    src={["/stickers/flying-documents.png", "/stickers/envelope.png", "/stickers/coffee.png"][index % 3]}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute bottom-1 right-1 z-0 w-12 select-none opacity-60"
                  />
                  <div className="relative z-10 flex min-w-0 items-start gap-3">
                    <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-secondary to-accent/70 text-primary shadow-xs ring-1 ring-inset ring-border">
                      <FileIcon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-foreground">
                          {order.document.fileName}
                        </span>
                        <FormatBadge format={order.document.format} />
                      </div>
                      <p className="mt-1 truncate text-xs text-muted-foreground">
                        {student?.name ?? "Student"} · {order.code} · {timeAgo(order.createdAt)}
                      </p>
                      <p className="mt-1 text-xs text-muted-foreground">
                        {formatPresetOptions(
                          order.options.pages,
                          order.options.color,
                          order.options.sides,
                          order.options.copies,
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="relative z-10 flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-foreground">{formatPKR(order.total)}</p>
                      <div className="mt-1 flex justify-end">
                        <StatusPill status={order.status} />
                      </div>
                    </div>
                    <ChevronRightIcon className="h-4 w-4 text-muted-foreground" />
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}
