"use client";

import { useState } from "react";
import Link from "next/link";
import { FormatBadge } from "./FormatBadge";
import { StatusPill } from "./StatusPill";
import { ChevronRightIcon, FileIcon } from "./icons";
import { buttonVariants } from "./ui/button";
import { formatPKR, formatPresetOptions, timeAgo } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { OrderStatus, Role } from "@/lib/types";

type Filter = "all" | OrderStatus;

const FILTERS: Array<{ key: Filter; label: string }> = [
  { key: "all", label: "All" },
  { key: "paid", label: "Awaiting approval" },
  { key: "approved", label: "Queued" },
  { key: "printing", label: "Printing" },
  { key: "completed", label: "Completed" },
  { key: "rejected", label: "Rejected" },
];

export function OrderHistoryView({ role }: { role: Role }) {
  const { state, activeStudent } = useStore();
  const [filter, setFilter] = useState<Filter>("all");
  const [query, setQuery] = useState("");

  const isStudent = role === "student";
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
        <p className="text-sm font-semibold text-primary">{isStudent ? "Student portal" : "Vendor console"}</p>
        <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Order history
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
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
          className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-foreground shadow-xs outline-none transition placeholder:text-muted-foreground focus:border-ring focus:ring-2 focus:ring-ring/20 sm:max-w-sm"
        />
        <span className="text-xs text-muted-foreground">
          Showing {visible.length} of {scoped.length} orders
        </span>
      </div>

      <div className="flex gap-1 overflow-x-auto rounded-xl bg-secondary/60 p-1 text-sm font-medium">
        {FILTERS.map((f) => {
          const active = filter === f.key;
          const count = f.key === "all" ? scoped.length : counts[f.key];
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
            src={isStudent ? "/stickers/paper-stack.png" : "/stickers/checklist.png"}
            alt=""
            aria-hidden="true"
            draggable={false}
            className="pointer-events-none absolute bottom-3 right-3 w-20 select-none opacity-70"
          />
          <p className="text-sm font-medium text-foreground">
            {scoped.length === 0 ? "No orders yet" : "No orders match your filters"}
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            {scoped.length === 0
              ? isStudent
                ? "Place your first print order and it will show up here."
                : "Paid student orders will appear here for review."
              : "Try a different status filter or clear the search."}
          </p>
          {scoped.length === 0 && isStudent && (
            <Link href="/student/new" className={buttonVariants({ className: "mt-4" })}>
              Start a print order
            </Link>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map((order, index) => {
            const student = isStudent
              ? null
              : state.students.find((s) => s.id === order.studentId);
            return (
              <Link
                key={order.id}
                href={`${base}/orders/${order.id}`}
                className="relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-card transition hover:-translate-y-px hover:border-primary/30 hover:shadow-gold sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <img
                  src={["/stickers/hourglass.png", "/stickers/envelope.png", "/stickers/open-book.png"][index % 3]}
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
                      {student ? `${student.name} · ` : ""}
                      {order.code} · {timeAgo(order.createdAt)}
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
    </div>
  );
}
