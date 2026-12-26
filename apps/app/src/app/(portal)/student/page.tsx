"use client";

import type { ComponentType } from "react";
import Link from "next/link";
import { FormatBadge } from "@/components/FormatBadge";
import { StatusPill } from "@/components/StatusPill";
import { CheckIcon, ChevronRightIcon, CreditCardIcon, FileIcon } from "@/components/icons";
import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { formatPKR, formatPresetOptions, timeAgo } from "@/lib/format";
import { useStore } from "@/lib/store";

function StatCard({
  icon: Icon,
  label,
  value,
}: {
  icon: ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <Card className="flex items-center gap-4 rounded-2xl p-5">
      <span className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-gradient-to-br from-secondary to-accent/70 text-primary shadow-xs ring-1 ring-inset ring-border">
        <Icon className="h-5 w-5" />
      </span>
      <div>
        <p className="text-sm font-medium text-muted-foreground">{label}</p>
        <p className="mt-0.5 text-[1.75rem] font-bold leading-tight tracking-tight text-foreground">
          {value}
        </p>
      </div>
    </Card>
  );
}

export default function StudentDashboardPage() {
  const { state, activeStudent } = useStore();

  const myOrders = state.orders
    .filter((o) => o.studentId === activeStudent.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const activeCount = myOrders.filter((o) =>
    ["paid", "approved", "printing"].includes(o.status),
  ).length;
  const completedCount = myOrders.filter((o) => o.status === "completed").length;
  const totalSpent = myOrders
    .filter((o) => o.status !== "rejected")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-primary">Student dashboard</p>
          <div className="mt-1 flex items-end gap-2 sm:gap-4">
            <h1 className="font-serif text-4xl font-bold tracking-tight text-foreground sm:text-[2.75rem] sm:leading-none">
              Hi, {activeStudent.name.split(" ")[0]}
            </h1>
          </div>
          <p className="mt-2 text-sm text-muted-foreground">
            {activeStudent.email} · {activeStudent.studentId}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link href="/student/orders" className={buttonVariants({ variant: "outline" })}>
            Order history
          </Link>
          <Link href="/student/new" className={buttonVariants()}>
            New print order
            <ChevronRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={FileIcon} label="Active orders" value={String(activeCount)} />
        <StatCard icon={CheckIcon} label="Completed" value={String(completedCount)} />
        <StatCard icon={CreditCardIcon} label="Total spent" value={formatPKR(totalSpent)} />
      </div>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-foreground">My orders</h2>
          <span className="text-xs text-muted-foreground">{myOrders.length} total</span>
        </div>

        {myOrders.length === 0 ? (
          <div className="relative mt-4 rounded-2xl border border-dashed border-border bg-card p-10 text-center shadow-card">
            <p className="text-sm font-medium text-foreground">No orders yet</p>
            <p className="mt-1 text-sm text-muted-foreground">
              Create your first print order to see it tracked here.
            </p>
            <Link href="/student/new" className={buttonVariants({ className: "mt-4" })}>
              Start a print order
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {myOrders.map((order) => (
              <Link
                key={order.id}
                href={`/student/orders/${order.id}`}
                className="relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-4 shadow-card transition hover:-translate-y-px hover:border-primary/30 hover:shadow-gold sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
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
                    <p className="mt-1 text-xs text-muted-foreground">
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
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
