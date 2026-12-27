"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { FormatBadge } from "@/components/FormatBadge";
import { NotFound } from "@/components/NotFound";
import { StatusPill } from "@/components/StatusPill";
import { Timeline } from "@/components/Timeline";
import { AlertIcon, ArrowLeftIcon, CheckIcon, FileIcon } from "@/components/icons";
import { Card } from "@/components/ui/card";
import {
  formatDateTime,
  formatFileSize,
  formatPKR,
  PAYMENT_LABELS,
  timeAgo,
} from "@/lib/format";
import { formatDeliveryEstimate, resolveOrderDelivery } from "@/lib/delivery";
import { priceBreakdown } from "@/lib/pricing";
import { useStore } from "@/lib/store";

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium text-foreground">{value}</dd>
    </div>
  );
}

export default function StudentOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const { state, vendor } = useStore();
  const [justPaid, setJustPaid] = useState(false);

  useEffect(() => {
    try {
      if (window.sessionStorage.getItem("printq-just-paid") === orderId) {
        setJustPaid(true);
        window.sessionStorage.removeItem("printq-just-paid");
      }
    } catch {
      // Storage unavailable – simply skip the banner.
    }
  }, [orderId]);

  const order = state.orders.find((o) => o.id === orderId);
  if (!order) {
    return (
      <NotFound
        message="We couldn't find that order. It may have been reset with the sample data."
        backTo="/student"
        backLabel="Back to student dashboard"
      />
    );
  }

  const breakdown = priceBreakdown(order.options);
  const { location: deliveryLocationInfo, estimatedMinutes } = resolveOrderDelivery(order);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        href="/student"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to dashboard
      </Link>

      {justPaid && (
        <div className="flex items-start gap-3 rounded-2xl border border-[#00A6D6]/30 bg-[#E7F6FC] p-4">
          <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-[#00A6D6] text-white">
            <CheckIcon className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-[#0A5570]">Payment successful</p>
            <p className="mt-0.5 text-sm text-[#0A5570]">
              Your order is paid and has been sent to the Print Agent automatically.
              {deliveryLocationInfo && estimatedMinutes
                ? ` Estimated delivery to ${deliveryLocationInfo.name}: ${formatDeliveryEstimate(estimatedMinutes)}.`
                : " You can track its status here."}
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-serif text-2xl font-semibold tracking-tight text-foreground">
              {order.code}
            </h1>
            <StatusPill status={order.status} />
          </div>
          <p className="mt-1 text-sm text-muted-foreground">
            Placed {formatDateTime(order.createdAt)} · {timeAgo(order.createdAt)}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs uppercase tracking-wide text-muted-foreground">Total paid</p>
          <p className="text-xl font-semibold tracking-tight text-foreground">
            {formatPKR(order.total)}
          </p>
        </div>
      </div>

      {order.rejectReason && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-300/70 bg-rose-50 p-4">
          <AlertIcon className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <p className="text-sm font-semibold text-rose-900">
              {order.status === "rejected" ? "Order rejected" : "Printing issue"}
            </p>
            <p className="mt-0.5 text-sm text-rose-800">{order.rejectReason}</p>
          </div>
        </div>
      )}

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="space-y-5">
          <Card
            className="p-5 sm:p-6"
          >
            <h2 className="text-sm font-semibold text-foreground">Document & print settings</h2>
            <div className="mt-4 flex items-start gap-3">
              <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-secondary/70 text-primary">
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
                  {order.document.pages} pages · {formatFileSize(order.document.sizeKb)}
                </p>
              </div>
            </div>

            <dl className="mt-5 grid gap-4 border-t border-border pt-5 text-sm sm:grid-cols-2">
              <DetailItem label="Colour" value={breakdown.modeLabel} />
              <DetailItem label="Sides" value={breakdown.sidesLabel} />
              <DetailItem label="Copies" value={String(order.options.copies)} />
              <DetailItem label="Pages" value={String(order.options.pages)} />
              <DetailItem label="Rate per page" value={formatPKR(breakdown.ratePerPage)} />
              <DetailItem label="Print vendor" value={vendor.shopName} />
              <DetailItem
                label="Delivery location"
                value={deliveryLocationInfo?.name ?? "Not specified"}
              />
              <DetailItem
                label="Estimated delivery"
                value={estimatedMinutes ? formatDeliveryEstimate(estimatedMinutes) : "—"}
              />
            </dl>
            <p className="mt-3 text-xs text-muted-foreground">
              The estimate includes base delivery time, printing time for the selected pages and
              copies, and the live Print Agent queue.
            </p>
          </Card>

          <Card
            className="p-5 sm:p-6"
          >
            <h2 className="text-sm font-semibold text-foreground">Payment</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <DetailItem label="Method" value={PAYMENT_LABELS[order.payment.method]} />
              <DetailItem label="Reference" value={order.payment.reference} />
              <DetailItem label="Paid at" value={formatDateTime(order.payment.paidAt)} />
              <DetailItem label="Amount" value={formatPKR(order.payment.amount)} />
            </dl>
            <p className="mt-4 text-xs text-muted-foreground">
              Payment has been confirmed for this order.
            </p>
          </Card>
        </div>

        <Card
          className="h-fit p-5 sm:p-6"
        >
          <h2 className="text-sm font-semibold text-foreground">Order timeline</h2>
          <div className="mt-4">
            <Timeline history={order.history} />
          </div>
        </Card>
      </div>
    </div>
  );
}
