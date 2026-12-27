"use client";

import { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { DocumentPreview } from "@/components/DocumentPreview";
import { FormatBadge } from "@/components/FormatBadge";
import { NotFound } from "@/components/NotFound";
import { StatusPill } from "@/components/StatusPill";
import { Timeline } from "@/components/Timeline";
import { AlertIcon, ArrowLeftIcon, CheckIcon, XIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { formatFileSize, formatPKR, timeAgo } from "@/lib/format";
import { priceBreakdown } from "@/lib/pricing";
import { useStore } from "@/lib/store";

const ROSE_BTN =
  "border-rose-300/70 bg-card text-rose-600 hover:bg-rose-50 hover:text-rose-600";

export default function VendorOrderDetailPage() {
  const { orderId } = useParams<{ orderId: string }>();
  const {
    state,
    agentStatus,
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
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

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

  const runAction = async (action: () => Promise<void>): Promise<boolean> => {
    if (busy) return false;
    setBusy(true);
    setActionError(null);
    try {
      await action();
      return true;
    } catch (error) {
      setActionError(
        error instanceof Error ? error.message : "The action could not be completed.",
      );
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleApprove = () => {
    void runAction(async () => {
      await approveOrder(order.id);
      setShowReject(false);
    });
  };

  const handleReject = () => {
    const reason = rejectReason;
    void runAction(async () => {
      await rejectOrder(order.id, reason);
      setShowReject(false);
      setRejectReason("");
    });
  };

  const handleFail = () => {
    const reason = failReason;
    void runAction(async () => {
      await failPrinting(order.id, reason);
      setShowFail(false);
      setFailReason("");
    });
  };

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
        <Card
          className="p-5 sm:p-6"
        >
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
          </dl>
        </Card>

        <div className="space-y-5">
          <Card
            className="p-5 sm:p-6"
          >
            <h2 className="text-sm font-semibold text-foreground">Vendor actions</h2>
            <div className="mt-4 space-y-3">
              {actionError && (
                <div className="flex items-start gap-2 rounded-xl border border-rose-300/70 bg-rose-50 px-3.5 py-3 text-sm text-rose-800">
                  <AlertIcon className="mt-0.5 h-4 w-4 shrink-0" />
                  <span>{actionError}</span>
                </div>
              )}
              {order.status === "paid" && (
                <>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    This order is paid and waiting for your review. Approving it queues the job for
                    the Print Agent.
                  </p>
                  <Button
                    disabled={busy}
                    onClick={handleApprove}
                    className="w-full bg-primary text-white hover:bg-primary/90"
                  >
                    <CheckIcon className="h-4 w-4" />
                    Approve & queue for printing
                  </Button>
                  {!showReject ? (
                    <Button
                      disabled={busy}
                      variant="outline"
                      onClick={() => setShowReject(true)}
                      className={`w-full ${ROSE_BTN}`}
                    >
                      <XIcon className="h-4 w-4" />
                      Reject order
                    </Button>
                  ) : (
                    <div className="rounded-xl border border-rose-300/70 bg-rose-50/70 p-3.5">
                      <label
                        htmlFor="reject-reason"
                        className="text-xs font-semibold uppercase tracking-wide text-rose-700"
                      >
                        Reason for rejection
                      </label>
                      <Textarea
                        id="reject-reason"
                        rows={3}
                        value={rejectReason}
                        onChange={(e) => setRejectReason(e.target.value)}
                        placeholder="e.g. The uploaded file is unreadable…"
                        className="mt-2 border-rose-200 bg-card"
                      />
                      <div className="mt-3 flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setShowReject(false);
                            setRejectReason("");
                          }}
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          disabled={busy || !rejectReason.trim()}
                          onClick={handleReject}
                          className="flex-1 bg-rose-600 text-white hover:bg-rose-500"
                        >
                          Confirm reject
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {order.status === "approved" && (
                <>
                  <div className="flex items-center gap-2 rounded-xl bg-[#E7F6FC] px-3.5 py-3 text-sm text-[#0A5570]">
                    <span className="relative flex h-2 w-2">
                      <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#00A6D6] opacity-75" />
                      <span className="relative inline-flex h-2 w-2 rounded-full bg-[#00A6D6]" />
                    </span>
                    Queued for the Print Agent – waiting to pick up the job
                  </div>
                  <Button disabled={busy} onClick={() => void runAction(() => startPrinting(order.id))} className="w-full">
                    Simulate Print Agent: start printing
                  </Button>
                  <p className="text-xs leading-relaxed text-muted-foreground">
                    In the full system the Print Agent receives this job automatically over a secure
                    WebSocket connection.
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
                    Print Agent is printing on {agentStatus?.printer ?? state.vendors.find((v) => v.id === state.activeVendorId)?.printerName ?? "the connected printer"}
                  </div>
                  <Button
                    disabled={busy}
                    onClick={() => void runAction(() => completeOrder(order.id))}
                    className="w-full bg-primary text-white hover:bg-primary/90"
                  >
                    <CheckIcon className="h-4 w-4" />
                    Mark as completed
                  </Button>
                  {!showFail ? (
                    <Button
                      disabled={busy}
                      variant="outline"
                      onClick={() => setShowFail(true)}
                      className={`w-full ${ROSE_BTN}`}
                    >
                      <AlertIcon className="h-4 w-4" />
                      Report printing error
                    </Button>
                  ) : (
                    <div className="rounded-xl border border-rose-300/70 bg-rose-50/70 p-3.5">
                      <label
                        htmlFor="fail-reason"
                        className="text-xs font-semibold uppercase tracking-wide text-rose-700"
                      >
                        Printer error details
                      </label>
                      <Textarea
                        id="fail-reason"
                        rows={3}
                        value={failReason}
                        onChange={(e) => setFailReason(e.target.value)}
                        placeholder="e.g. Printer disconnected – paper jam…"
                        className="mt-2 border-rose-200 bg-card"
                      />
                      <div className="mt-3 flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setShowFail(false);
                            setFailReason("");
                          }}
                          className="flex-1"
                        >
                          Cancel
                        </Button>
                        <Button
                          size="sm"
                          disabled={busy || !failReason.trim()}
                          onClick={handleFail}
                          className="flex-1 bg-rose-600 text-white hover:bg-rose-500"
                        >
                          Report error
                        </Button>
                      </div>
                    </div>
                  )}
                </>
              )}

              {order.status === "completed" && (
                <div className="rounded-xl bg-[#E7F6FC] px-3.5 py-3 text-sm text-[#0A5570]">
                  This job has been printed successfully and is ready for pickup.
                </div>
              )}

              {order.status === "rejected" && (
                <div className="rounded-xl bg-rose-100 px-3.5 py-3 text-sm text-rose-700">
                  This order was rejected{order.rejectReason ? `: ${order.rejectReason}` : "."}
                </div>
              )}
            </div>
          </Card>

          <Card
            className="p-5 sm:p-6"
          >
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
