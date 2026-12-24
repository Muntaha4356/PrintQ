import { Link, useLocation, useParams } from "react-router-dom";
import { FormatBadge } from "../components/FormatBadge";
import { NotFound } from "../components/NotFound";
import { StatusPill } from "../components/StatusPill";
import { Timeline } from "../components/Timeline";
import { AlertIcon, ArrowLeftIcon, CheckIcon, FileIcon } from "../components/icons";
import {
  formatDateTime,
  formatFileSize,
  formatPKR,
  PAYMENT_LABELS,
  timeAgo,
} from "../lib/format";
import { priceBreakdown } from "../lib/pricing";
import { useStore } from "../lib/store";

function DetailItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-slate-400">{label}</dt>
      <dd className="mt-0.5 font-medium text-slate-800">{value}</dd>
    </div>
  );
}

export default function StudentOrderDetail() {
  const { orderId } = useParams();
  const location = useLocation();
  const { state, vendor } = useStore();
  const justPaid = Boolean((location.state as { justPaid?: boolean } | null)?.justPaid);

  const order = state.orders.find((o) => o.id === orderId);
  if (!order) {
    return (
      <NotFound
        message="We couldn't find that order. It may have been reset with the demo data."
        backTo="/student"
        backLabel="Back to student dashboard"
      />
    );
  }

  const breakdown = priceBreakdown(order.options);

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/student"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 transition hover:text-slate-800"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to dashboard
      </Link>

      {justPaid && (
        <div className="flex items-start gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
          <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-full bg-emerald-500 text-white">
            <CheckIcon className="h-3.5 w-3.5" />
          </span>
          <div>
            <p className="text-sm font-semibold text-emerald-900">Payment successful (mock)</p>
            <p className="mt-0.5 text-sm text-emerald-800">
              Your order is now with {vendor.shopName} for approval. You can track its status here.
            </p>
          </div>
        </div>
      )}

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{order.code}</h1>
            <StatusPill status={order.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            Placed {formatDateTime(order.createdAt)} · {timeAgo(order.createdAt)}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs uppercase tracking-wide text-slate-400">Total paid</p>
          <p className="text-xl font-semibold tracking-tight text-slate-900">
            {formatPKR(order.total)}
          </p>
        </div>
      </div>

      {order.rejectReason && (
        <div className="flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4">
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
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-slate-900">Document & print settings</h2>
            <div className="mt-4 flex items-start gap-3">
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
                <p className="mt-1 text-xs text-slate-500">
                  {order.document.pages} pages · {formatFileSize(order.document.sizeKb)}
                </p>
              </div>
            </div>

            <dl className="mt-5 grid gap-4 border-t border-slate-100 pt-5 text-sm sm:grid-cols-2">
              <DetailItem label="Colour" value={breakdown.modeLabel} />
              <DetailItem label="Sides" value={breakdown.sidesLabel} />
              <DetailItem label="Copies" value={String(order.options.copies)} />
              <DetailItem label="Pages" value={String(order.options.pages)} />
              <DetailItem label="Rate per page" value={formatPKR(breakdown.ratePerPage)} />
              <DetailItem label="Print vendor" value={vendor.shopName} />
            </dl>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-slate-900">Payment (mock)</h2>
            <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
              <DetailItem label="Method" value={PAYMENT_LABELS[order.payment.method]} />
              <DetailItem label="Reference" value={order.payment.reference} />
              <DetailItem label="Paid at" value={formatDateTime(order.payment.paidAt)} />
              <DetailItem label="Amount" value={formatPKR(order.payment.amount)} />
            </dl>
            <p className="mt-4 text-xs text-slate-400">
              This was a simulated payment – no real money was charged.
            </p>
          </section>
        </div>

        <section className="h-fit rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">Order timeline</h2>
          <div className="mt-4">
            <Timeline history={order.history} />
          </div>
        </section>
      </div>
    </div>
  );
}
