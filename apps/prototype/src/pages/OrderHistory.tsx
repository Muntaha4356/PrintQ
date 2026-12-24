import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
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

export default function OrderHistory() {
  const { state, activeStudent } = useStore();
  const location = useLocation();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const isStudent = !location.pathname.startsWith("/vendor");
  const base = isStudent ? "/student" : "/vendor";

  const scoped = state.orders
    .filter((order) => (isStudent ? order.studentId === activeStudent.id : true))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const counts: Record<OrderStatus, number> = {
    paid: scoped.filter((o) => o.status === "paid").length,
    approved: scoped.filter((o) => o.status === "approved").length,
    printing: scoped.filter((o) => o.status === "printing").length,
    completed: scoped.filter((o) => o.status === "completed").length,
    rejected: scoped.filter((o) => o.status === "rejected").length,
  };

  const normalizedQuery = query.trim().toLowerCase();
  const visible = scoped.filter((order) => {
    if (filter !== "all" && order.status !== filter) return false;
    if (!normalizedQuery) return true;
    const student = isStudent ? null : state.students.find((s) => s.id === order.studentId);
    return (
      order.code.toLowerCase().includes(normalizedQuery) ||
      order.document.fileName.toLowerCase().includes(normalizedQuery) ||
      (student ? student.name.toLowerCase().includes(normalizedQuery) : false)
    );
  });

  return (
    <div className="space-y-6">
      <div>
        <p
          className={`text-sm font-medium ${isStudent ? "text-indigo-600" : "text-emerald-600"}`}
        >
          {isStudent ? "Student portal" : "Vendor console"}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Order history</h1>
        <p className="mt-1 text-sm text-slate-500">
          {isStudent
            ? "Every print order you've placed, with its latest status."
            : "All student print orders handled by the print shop."}
        </p>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={
            isStudent
              ? "Search by order code or document…"
              : "Search by code, student or document…"
          }
          className="w-full rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 sm:max-w-sm"
        />
        <span className="text-xs text-slate-400">
          Showing {visible.length} of {scoped.length} orders
        </span>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-slate-100 p-1 text-sm font-medium">
        {FILTERS.map((f) => {
          const active = filter === f.key;
          const count = f.key === "all" ? scoped.length : counts[f.key];
          return (
            <button
              key={f.key}
              type="button"
              onClick={() => setFilter(f.key)}
              className={`flex shrink-0 items-center gap-1.5 rounded-lg px-3 py-2 transition ${
                active ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 hover:text-slate-800"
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
          <p className="text-sm font-medium text-slate-700">
            {scoped.length === 0 ? "No orders yet" : "No orders match your filters"}
          </p>
          <p className="mt-1 text-sm text-slate-500">
            {scoped.length === 0
              ? isStudent
                ? "Place your first print order and it will show up here."
                : "Paid student orders will appear here for review."
              : "Try a different status filter or clear the search."}
          </p>
          {scoped.length === 0 && isStudent && (
            <Link
              to="/student/new"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
            >
              Start a print order
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((order) => {
            const student = isStudent
              ? null
              : state.students.find((s) => s.id === order.studentId);
            return (
              <Link
                key={order.id}
                to={`${base}/orders/${order.id}`}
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
                      {student ? `${student.name} · ` : ""}
                      {order.code} · {timeAgo(order.createdAt)}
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
                    <p className="text-sm font-semibold text-slate-900">{formatPKR(order.total)}</p>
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
    </div>
  );
}
