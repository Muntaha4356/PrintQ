import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { DocumentPreview } from "../components/DocumentPreview";
import { FormatBadge } from "../components/FormatBadge";
import { NotFound } from "../components/NotFound";
import { StatusPill } from "../components/StatusPill";
import { Timeline } from "../components/Timeline";
import { AlertIcon, ArrowLeftIcon, CheckIcon, XIcon } from "../components/icons";
import { formatFileSize, formatPKR, timeAgo } from "../lib/format";
import { priceBreakdown } from "../lib/pricing";
import { useStore } from "../lib/store";

const ROSE_BTN =
  "inline-flex w-full items-center justify-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50";

export default function VendorOrderDetail() {
  const { orderId } = useParams();
  const {
    state,
    approveOrder,
    rejectOrder,
    startPrinting,
    completeOrder,
    failPrinting,
  } = useStore();

  const [showReject, setShowReject] = useState(false);
  const [rejectReason, setRejectReason] = useState("");
  const [showFail, setShowFail] = useState(false);
  const [failReason, setFailReason] = useState("");

  const order = state.orders.find((o) => o.id === orderId);
  if (!order) {
    return (
      <NotFound
        message="We couldn't find that order. It may have been reset with the demo data."
        backTo="/vendor"
        backLabel="Back to vendor dashboard"
      />
    );
  }

  const student = state.students.find((s) => s.id === order.studentId);
  const breakdown = priceBreakdown(order.options);

  const handleApprove = () => {
    approveOrder(order.id);
    setShowReject(false);
  };

  const handleReject = () => {
    rejectOrder(order.id, rejectReason);
    setShowReject(false);
    setRejectReason("");
  };

  const handleFail = () => {
    failPrinting(order.id, failReason);
    setShowFail(false);
    setFailReason("");
  };

  return (
    <div className="space-y-6">
      <Link
        to="/vendor"
        className="inline-flex items-center gap-1.5 text-sm text-slate-500 transition hover:text-slate-800"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        Back to vendor dashboard
      </Link>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-semibold tracking-tight text-slate-900">{order.code}</h1>
            <StatusPill status={order.status} />
          </div>
          <p className="mt-1 text-sm text-slate-500">
            {order.document.fileName} · {student?.name ?? "Student"}
            {student ? ` (${student.studentId})` : ""} · {timeAgo(order.createdAt)}
          </p>
        </div>
        <div className="sm:text-right">
          <p className="text-xs uppercase tracking-wide text-slate-400">Order total</p>
          <p className="text-xl font-semibold tracking-tight text-slate-900">
            {formatPKR(order.total)}
          </p>
        </div>
      </div>

      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900">Document preview</h2>
            <FormatBadge format={order.document.format} />
          </div>
          <div className="mt-4">
            <DocumentPreview document={order.document} />
          </div>
          <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5 text-sm sm:grid-cols-3">
            <div>
              <dt className="text-xs text-slate-400">Pages</dt>
              <dd className="mt-0.5 font-medium text-slate-800">{order.options.pages}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Copies</dt>
              <dd className="mt-0.5 font-medium text-slate-800">{order.options.copies}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Colour</dt>
              <dd className="mt-0.5 font-medium text-slate-800">{breakdown.modeLabel}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Sides</dt>
              <dd className="mt-0.5 font-medium text-slate-800">{breakdown.sidesLabel}</dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">Rate / page</dt>
              <dd className="mt-0.5 font-medium text-slate-800">
                {formatPKR(breakdown.ratePerPage)}
              </dd>
            </div>
            <div>
              <dt className="text-xs text-slate-400">File size</dt>
              <dd className="mt-0.5 font-medium text-slate-800">
                {formatFileSize(order.document.sizeKb)}
              </dd>
            </div>
          </dl>
        </section>

        <div className="space-y-5">
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-slate-900">Vendor actions</h2>
            <div className="mt-4 space-y-3">
              {order.status === "paid" && (
                <>
                  <p className="text-sm leading-relaxed text-slate-500">
                    This order is paid and waiting for your review. Approving it queues the job for
                    the Print Agent.
                  </p>
                  <button
                    type="button"
                    onClick={handleApprove}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500"
                  >
                    <CheckIcon className="h-4 w-4" />
                    Approve & queue for printing
                  </button>
                  {!showReject ? (
                    <button type="button" onClick={() => setShowReject(true)} className={ROSE_BTN}>
                      <XIcon className="h-4 w-4" />
                      Reject order
                    </button>
                  ) : (
                    <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
                      <label
                        htmlFor="reject-reason"
                        className="text-xs font-semibold uppercase tracking-wide text-rose-700"
                      >
                        Reason for rejection
                      </label>
                      <textarea
                        id="reject-reason"
                        rows={3}
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="e.g. The uploaded file is unreadable…"
                        className="mt-2 w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-rose-400"
                      />
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowReject(false);
                            setRejectReason("");
                          }}
                          className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-slate-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={!rejectReason.trim()}
                          onClick={handleReject}
                          className="inline-flex flex-1 items-center justify-center rounded-lg bg-rose-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Confirm reject
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {order.status === "approved" && (
                <>
                  <div className="flex items-center gap-2 rounded-xl bg-sky-50 px-3.5 py-3 text-sm text-sky-800">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-sky-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-sky-500" />
                    </span>
                    Queued for the Print Agent – waiting to pick up the job
                  </div>
                  <button
                    type="button"
                    onClick={() => startPrinting(order.id)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
                  >
                    Simulate Print Agent: start printing
                  </button>
                  <p className="text-xs leading-relaxed text-slate-400">
                    In the full system the Print Agent receives this job automatically over a secure
                    WebSocket connection.
                  </p>
                </>
              )}

              {order.status === "printing" && (
                <>
                  <div className="flex items-center gap-2 rounded-xl bg-indigo-50 px-3.5 py-3 text-sm text-indigo-800">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-indigo-400 opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-indigo-500" />
                    </span>
                    Print Agent is printing on Lab LaserJet 1020
                  </div>
                  <button
                    type="button"
                    onClick={() => completeOrder(order.id)}
                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-500"
                  >
                    <CheckIcon className="h-4 w-4" />
                    Mark as completed
                  </button>
                  {!showFail ? (
                    <button type="button" onClick={() => setShowFail(true)} className={ROSE_BTN}>
                      <AlertIcon className="h-4 w-4" />
                      Report printing error
                    </button>
                  ) : (
                    <div className="rounded-xl border border-rose-200 bg-rose-50/60 p-3.5">
                      <label
                        htmlFor="fail-reason"
                        className="text-xs font-semibold uppercase tracking-wide text-rose-700"
                      >
                        Printer error details
                      </label>
                      <textarea
                        id="fail-reason"
                        rows={3}
                        value={failReason}
                        onChange={(e) => setFailReason(e.target.value)}
                        placeholder="e.g. Printer disconnected – paper jam…"
                        className="mt-2 w-full rounded-lg border border-rose-200 bg-white px-3 py-2 text-sm outline-none transition focus:border-rose-400"
                      />
                      <div className="mt-3 flex gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setShowFail(false);
                            setFailReason("");
                          }}
                          className="inline-flex flex-1 items-center justify-center rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-600 transition hover:border-slate-300"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          disabled={!failReason.trim()}
                          onClick={handleFail}
                          className="inline-flex flex-1 items-center justify-center rounded-lg bg-rose-600 px-3 py-2 text-xs font-medium text-white transition hover:bg-rose-500 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          Report error
                        </button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {order.status === "completed" && (
                <div className="rounded-xl bg-emerald-50 px-3.5 py-3 text-sm text-emerald-800">
                  This job has been printed successfully and is ready for pickup.
                </div>
              )}

              {order.status === "rejected" && (
                <div className="rounded-xl bg-rose-50 px-3.5 py-3 text-sm text-rose-800">
                  This order was rejected{order.rejectReason ? `: ${order.rejectReason}` : "."}
                </div>
              )}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-slate-900">Order timeline</h2>
            <div className="mt-4">
              <Timeline history={order.history} />
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
