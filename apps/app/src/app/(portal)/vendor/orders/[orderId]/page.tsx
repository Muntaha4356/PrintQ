"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { DocumentPreview } from "@/components/DocumentPreview";
import { FormatBadge } from "@/components/FormatBadge";
import { NotFound } from "@/components/NotFound";
import { StatusPill } from "@/components/StatusPill";
import { Timeline } from "@/components/Timeline";
import { AlertIcon, ArrowLeftIcon } from "@/components/icons";
import { Card } from "@/components/ui/card";
import { formatFileSize, formatPKR, timeAgo } from "@/lib/format";
import { formatDeliveryEstimate, resolveOrderDelivery } from "@/lib/delivery";
import { priceBreakdown } from "@/lib/pricing";
import { useStore } from "@/lib/store";

export default function VendorOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { state, agentStatus } = useStore();

  const order = state.orders.find((o) => o.id === orderId);
  if (!order) {
    return (
      <NotFound
        message="We couldn't find that order. It may have been reset with the sample data."
        backTo="/vendor"
        backLabel="Back to vendor dashboard"
      />
    );
  }

  const student = state.students.find((s) => s.id === order.studentId);
  const breakdown = priceBreakdown(order.options);
  const { location: deliveryLocationInfo, estimatedMinutes } = resolveOrderDelivery(order);
  const printerName =
    agentStatus?.printer ??
    state.vendors.find((v) => v.id === state.activeVendorId)?.printerName ??
    "the connected printer";

  return (
    <div className="space-y-6">
      <Link
        href="/vendor"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to vendor dashboard
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
              {order.code}
            </h1>
            <StatusPill status={order.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            {order.document.fileName} · {student?.name ?? "Student"}
            {student ? ` (${student.studentId})` : ""} · {timeAgo(order.createdAt)}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Order total</p>
          <p className="text-xl font-semibold tracking-tight text-foreground">
            {formatPKR(order.total)}
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <Card className="p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-foreground">Document preview</h2>
            <FormatBadge format={order.document.format} />
          </div>
          <div className="mt-4">
            <DocumentPreview document={order.document} />
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-border pt-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-muted-foreground">Pages</dt>
              <dd className="mt-0.5 font-medium text-foreground">{order.options.pages}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Copies</dt>
              <dd className="mt-0.5 font-medium text-foreground">{order.options.copies}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Colour</dt>
              <dd className="mt-0.5 font-medium text-foreground">{breakdown.modeLabel}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Sides</dt>
              <dd className="mt-0.5 font-medium text-foreground">{breakdown.sidesLabel}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Rate / page</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {formatPKR(breakdown.ratePerPage)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">File size</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {formatFileSize(order.document.sizeKb)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Delivery location</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {deliveryLocationInfo?.name ?? "Not specified"}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-muted-foreground">Estimated delivery</dt>
              <dd className="mt-0.5 font-medium text-foreground">
                {estimatedMinutes ? formatDeliveryEstimate(estimatedMinutes) : "—"}
              </dd>
            </div>
          </dl>
        </Card>

        <div className="space-y-5">
          <Card className="p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-foreground">Printing status</h2>
            <div className="mt-4 space-y-3">
              {(order.status === "paid" || order.status === "approved") && (
                <>
                  <div className="flex items-center gap-2 rounded-xl bg-[#E7F6FC] px-3.5 py-3 text-sm text-[#0A5570]">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00A6D6] opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00A6D6]" />
                    </span>
                    {order.status === "paid"
                      ? "Payment received – queueing for the Print Agent automatically"
                      : "Queued for the Print Agent – waiting to pick up the job"}
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    No approval is needed. Paid orders are sent to the Print Agent automatically;
                    you&apos;ll get a notification when a new order comes in.
                  </p>
                </>
              )}

              {order.status === "printing" && (
                <>
                  <div className="flex items-center gap-2 rounded-xl bg-[#14151A] px-3.5 py-3 text-sm text-[#F6F6F2]">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00A6D6] opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00A6D6]" />
                    </span>
                    Print Agent is printing on {printerName}
                  </div>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    The Print Agent will confirm whether printing succeeded or failed.
                  </p>
                </>
              )}

              {order.status === "completed" && (
                <div className="rounded-xl bg-[#E7F6FC] px-3.5 py-3 text-sm text-[#0A5570]">
                  The Print Agent confirmed this job was printed successfully and is ready for
                  pickup. The student has been notified.
                </div>
              )}

              {order.status === "rejected" && (
                <div className="flex items-start gap-2 rounded-xl bg-rose-100 px-3.5 py-3 text-sm text-rose-700">
                  <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>
                    Printing failed{order.rejectReason ? `: ${order.rejectReason}` : "."} The
                    student has been notified.
                  </span>
                </div>
              )}
            </div>
          </Card>

          <Card className="p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-foreground">Order timeline</h2>
            <div className="mt-4">
              <Timeline history={order.history} />
            </div>
          </Card>
        </div>
      </div>
    </div>
  );
}
