import { useState } from "react";
import { Link } from "react-router-dom";
import { FormatBadge } from "../components/FormatBadge";
import { StatusPill } from "../components/StatusPill";
import { ChevronRightIcon, FileIcon } from "../components/icons";
import { formatPKR, formatPresetOptions, timeAgo } from "../lib/format";
import { useStore } from "../lib/store";
import type { OrderStatus } from "../lib/types";

type Filter = "all" | OrderStatus;

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: "all", label: "All" },
  { key: "paid", label: "Awaiting approval" },
  { key: "approved", label: "Queued" },
  { key: "printing", label: "Printing" },
  { key: "completed", label: "Completed" },
  { key: "rejected", label: "Rejected" },
];

function StatBox({ label, value, tone, hint }: { label: string; value: number; tone: string; hint: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tracking-tight ${tone}`}>{value}</p>
      <p className="mt-0.5 text-xs text-slate-400">{hint}</p>
    </div>
  );
}

export default function VendorDashboard() {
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
          <p className="text-sm font-medium text-emerald-600">Vendor dashboard</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            {vendor.shopName}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Review paid orders, approve print jobs and monitor the Print Agent.
          </p>
        </div>
        <div className="inline-flex items-center gap-2 self-start rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-600 sm:self-auto">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-500" />
          </span>
          Print Agent connected · {vendor.printerName ?? "Default printer"}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatBox label="Awaiting approval" value={counts.paid} tone="text-amber-600" hint="Paid – needs review" />
        <StatBox label="Queued for printer" value={counts.approved} tone="text-sky-600" hint="Sent to Print Agent" />
        <StatBox label="Printing" value={counts.printing} tone="text-indigo-600" hint="In progress now" />
        <StatBox label="Completed" value={counts.completed} tone="text-emerald-600" hint="Ready for pickup" />
      </div>

      <section>
        <div className="mb-4 flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 text-sm font-medium">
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
                    ? "bg-white text-slate-900 shadow-sm"
                    : "text-slate-500 hover:text-slate-800"
                }`}
              >
                {f.label}
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-semibold ${
                    active ? "bg-slate-100 text-slate-600" : "bg-white/70 text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {visible.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No orders in this view</p>
            <p className="mt-1 text-sm text-slate-500">
              Pick another filter to see the rest of the demo orders.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {visible.map((order) => {
              const student = state.students.find((s) => s.id === order.studentId);
              return (
                <Link
                  key={order.id}
                  to={`/vendor/orders/${order.id}`}
                  className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-200 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
                >
                  <div className="flex min-w-0 items-start gap-3">
                    <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500">
                      <FileIcon className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="truncate text-sm font-semibold text-slate-900">
                          {order.document.fileName}
                        </span>
                        <FormatBadge format={order.document.format} />
                      </div>
                      <p className="mt-1 truncate text-xs text-slate-500">
                        {student?.name ?? "Student"} · {order.code} · {timeAgo(order.createdAt)}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {formatPresetOptions(
                          order.options.pages,
                          order.options.color,
                          order.options.sides,
                          order.options.copies,
                        )}
                      </p>
                    </div>
                  </div>
                  <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                    <div className="text-right">
                      <p className="text-sm font-semibold text-slate-900">
                        {formatPKR(order.total)}
                      </p>
                      <div className="mt-1 flex justify-end">
                        <StatusPill status={order.status} />
                      </div>
                    </div>
                    <ChevronRightIcon className="h-4 w-4 text-slate-400" />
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
