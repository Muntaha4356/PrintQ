"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FormatBadge } from "@/components/FormatBadge";
import {
  AlertIcon,
  ArrowLeftIcon,
  CheckIcon,
  FileIcon,
  UploadIcon,
} from "@/components/icons";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { formatFileSize, formatPKR } from "@/lib/format";
import { priceBreakdown, RATES } from "@/lib/pricing";
import { SAMPLE_DOCUMENTS } from "@/lib/seed";
import { useStore } from "@/lib/store";
import type { DocumentFormat, DocumentMeta, PaymentMethod, Sides } from "@/lib/types";

const STEPS = ["Document", "Print settings", "Review & pay"];

const PAYMENT_METHODS: Array<{ id: PaymentMethod; name: string; hint: string }> = [
  { id: "easypaisa", name: "EasyPaisa", hint: "Pay from your wallet" },
  { id: "jazzcash", name: "JazzCash", hint: "Pay from your wallet" },
  { id: "card", name: "Debit / Credit Card", hint: "Pay by debit or credit card" },
];

const LABEL = "block text-xs font-semibold uppercase tracking-wide text-muted-foreground";

function StepIndicator({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2 text-xs font-medium text-muted-foreground sm:gap-3">
      {STEPS.map((label, i) => {
        const index = i + 1;
        const done = step > index;
        const active = step === index;
        return (
          <li key={label} className="flex flex-1 items-center gap-2">
            <span
              className={`grid h-6 w-6 shrink-0 place-items-center rounded-full text-[11px] font-semibold ${
                done
                  ? "bg-emerald-500 text-white"
                  : active
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground"
              }`}
            >
              {done ? <CheckIcon className="h-3 w-3" /> : index}
            </span>
            <span className={`whitespace-nowrap ${active ? "text-foreground" : ""}`}>{label}</span>
            {index < STEPS.length && <span className="h-px flex-1 bg-border" />}
          </li>
        );
      })}
    </ol>
  );
}

function OptionCard({
  selected,
  onClick,
  title,
  subtitle,
  disabled,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  subtitle: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition disabled:opacity-50 ${
        selected
          ? "border-primary bg-secondary/60 ring-1 ring-primary/40"
          : "border-border bg-card hover:border-primary/40"
      }`}
    >
      <span>
        <span className="block text-sm font-medium text-foreground">{title}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{subtitle}</span>
      </span>
      <span
        className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
          selected ? "border-primary bg-primary" : "border-border"
        }`}
      >
        {selected && <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />}
      </span>
    </button>
  );
}

export default function NewOrderPage() {
  const { activeStudent, preferencesFor, createOrder, registerPreview } = useStore();
  const router = useRouter();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const defaults = preferencesFor(activeStudent.id);

  const [step, setStep] = useState(1);
  const [doc, setDoc] = useState<DocumentMeta | null>(null);
  const [pagesInput, setPagesInput] = useState("");
  const [color, setColor] = useState(defaults.defaultColor);
  const [sides, setSides] = useState<Sides>(defaults.defaultSides);
  const [copies, setCopies] = useState(defaults.defaultCopies);
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("easypaisa");
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [paying, setPaying] = useState(false);

  const parsedPages = Number.parseInt(pagesInput, 10);
  const validPages = Number.isFinite(parsedPages) && parsedPages > 0 ? parsedPages : 0;
  const options = { color, sides, copies, pages: validPages };
  const breakdown = priceBreakdown(options);

  const selectSample = (sample: DocumentMeta) => {
    setDoc({ ...sample, uploadedAt: new Date().toISOString() });
    setPagesInput(String(sample.pages));
    setUploadError(null);
  };

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
    const format: DocumentFormat | null =
      ext === "pdf" ? "pdf" : ext === "docx" ? "docx" : ext === "pptx" ? "pptx" : null;
    if (!format) {
      setUploadError("Only PDF, DOCX and PPTX files are supported.");
      return;
    }
    if (file.size > 25 * 1024 * 1024) {
      setUploadError("File is larger than the 25 MB limit.");
      return;
    }
    const id = `doc-${crypto.randomUUID()}`;
    if (format === "pdf") {
      registerPreview(id, URL.createObjectURL(file));
    }
    const meta: DocumentMeta = {
      id,
      fileName: file.name,
      format,
      sizeKb: Math.max(1, Math.round(file.size / 1024)),
      pages: 0,
      isSample: false,
      uploadedAt: new Date().toISOString(),
    };
    setDoc(meta);
    setPagesInput("");
    setUploadError(null);
  };

  const handlePay = () => {
    if (!doc || validPages < 1 || paying) return;
    setPaying(true);
    window.setTimeout(() => {
      const order = createOrder({
        studentId: activeStudent.id,
        document: { ...doc, pages: validPages },
        options,
        paymentMethod,
      });
      try {
        window.sessionStorage.setItem("printq-just-paid", order.id);
      } catch {
        // Storage unavailable – the banner just won't show.
      }
      router.push(`/student/orders/${order.id}`);
    }, 1000);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          href="/student"
          className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition hover:text-foreground"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to dashboard
        </Link>
        <h1 className="mt-3 font-serif text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          New print order
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Placing as {activeStudent.name} · {activeStudent.studentId}
        </p>
      </div>

      <Card
        className="p-5 sm:p-6"
        sticker="/stickers/checklist.png"
        stickerClassName="right-4 top-2 w-12 opacity-80"
      >
        <StepIndicator step={step} />
      </Card>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <Card
          className="p-5 sm:p-6"
          sticker="/stickers/paper-plane.png"
          stickerClassName="bottom-3 right-3 w-16 opacity-55"
        >
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-foreground">Choose a document</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Pick a sample document or upload your own PDF, DOCX or PPTX file.
                </p>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {SAMPLE_DOCUMENTS.map((sample) => {
                  const selected = doc?.id === sample.id;
                  return (
                    <button
                      key={sample.id}
                      type="button"
                      onClick={() => selectSample(sample)}
                      className={`flex items-start gap-3 rounded-xl border p-3.5 text-left transition ${
                        selected
                          ? "border-primary bg-secondary/60 ring-1 ring-primary/40"
                          : "border-border bg-card hover:border-primary/40"
                      }`}
                    >
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${
                          selected
                            ? "bg-primary text-primary-foreground"
                            : "bg-secondary/70 text-primary"
                        }`}
                      >
                        <FileIcon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <FormatBadge format={sample.format} />
                          {selected && <CheckIcon className="h-3.5 w-3.5 text-primary" />}
                        </span>
                        <span className="mt-1 block truncate text-sm font-medium text-foreground">
                          {sample.fileName}
                        </span>
                        <span className="mt-0.5 block text-xs text-muted-foreground">
                          {sample.pages} pages · {formatFileSize(sample.sizeKb)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-border" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-card px-3 text-xs uppercase tracking-wide text-muted-foreground">
                    or upload your own
                  </span>
                </div>
              </div>

              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.docx,.pptx"
                  className="hidden"
                  onChange={(e) => {
                    handleFile(e.target.files?.[0]);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-border bg-card px-4 py-6 text-center transition hover:border-primary/50 hover:bg-secondary/30"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-secondary/70 text-primary">
                    <UploadIcon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-medium text-foreground">Upload a document</span>
                  <span className="text-xs text-muted-foreground">
                    PDF, DOCX or PPTX · up to 25 MB · kept in the browser until the backend is
                    connected
                  </span>
                </button>

                {doc && !doc.isSample && (
                  <div className="mt-3 flex items-center gap-3 rounded-xl border border-primary/30 bg-secondary/50 px-3.5 py-3">
                    <FileIcon className="h-5 w-5 shrink-0 text-primary" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-sm font-medium text-foreground">
                        <FormatBadge format={doc.format} />
                        <span className="truncate">{doc.fileName}</span>
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {formatFileSize(doc.sizeKb)} · uploaded just now
                      </p>
                    </div>
                    <CheckIcon className="h-4 w-4 shrink-0 text-primary" />
                  </div>
                )}

                {uploadError && (
                  <p className="mt-2 text-xs font-medium text-destructive">{uploadError}</p>
                )}
              </div>

              <div className="flex justify-end">
                <Button disabled={!doc} onClick={() => setStep(2)}>
                  Continue
                </Button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-semibold text-foreground">Print settings</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Configure colour, sides and copies. The price updates instantly.
                </p>
              </div>

              <div>
                <p className={LABEL}>Colour mode</p>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <OptionCard
                    selected={!color}
                    onClick={() => setColor(false)}
                    title="Black & White"
                    subtitle={`Rs. ${RATES.bw.single} / page single-sided · Rs. ${RATES.bw.double} / page double-sided`}
                  />
                  <OptionCard
                    selected={color}
                    onClick={() => setColor(true)}
                    title="Colour"
                    subtitle={`Rs. ${RATES.color.single} / page single-sided · Rs. ${RATES.color.double} / page double-sided`}
                  />
                </div>
              </div>

              <div>
                <p className={LABEL}>Sides</p>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <OptionCard
                    selected={sides === "single"}
                    onClick={() => setSides("single")}
                    title="Single-sided"
                    subtitle="One page per sheet"
                  />
                  <OptionCard
                    selected={sides === "double"}
                    onClick={() => setSides("double")}
                    title="Double-sided"
                    subtitle="Two pages per sheet · lower per-page rate"
                  />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className={LABEL}>Copies</p>
                  <div className="mt-2 inline-flex items-center rounded-xl border border-border bg-card">
                    <button
                      type="button"
                      onClick={() => setCopies((c) => Math.max(1, c - 1))}
                      disabled={copies <= 1}
                      aria-label="Decrease copies"
                      className="h-10 w-10 text-lg text-muted-foreground transition hover:text-foreground disabled:opacity-30"
                    >
                      −
                    </button>
                    <span className="w-10 text-center text-sm font-semibold text-foreground">
                      {copies}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCopies((c) => Math.min(99, c + 1))}
                      disabled={copies >= 99}
                      aria-label="Increase copies"
                      className="h-10 w-10 text-lg text-muted-foreground transition hover:text-foreground disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className={LABEL} htmlFor="pages">
                    Pages in document
                  </label>
                  <Input
                    id="pages"
                    type="number"
                    min={1}
                    max={999}
                    inputMode="numeric"
                    value={pagesInput}
                    onChange={(e) => setPagesInput(e.target.value)}
                    placeholder="e.g. 8"
                    className="mt-2"
                  />
                  <p className="mt-1.5 text-xs text-muted-foreground">
                    {doc?.isSample
                      ? "Sample document page count – adjust if you like."
                      : "Enter the page count of your file (auto-detection is planned for the backend)."}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <Button variant="outline" onClick={() => setStep(1)}>
                  Back
                </Button>
                <Button disabled={validPages < 1} onClick={() => setStep(3)}>
                  Review order
                </Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-semibold text-foreground">Review & pay</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Check your order details, then complete your payment.
                </p>
              </div>

              <dl className="grid gap-x-6 gap-y-3 rounded-xl border border-border bg-secondary/40 p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-muted-foreground">Document</dt>
                  <dd className="mt-0.5 font-medium text-foreground">{doc?.fileName ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Pages</dt>
                  <dd className="mt-0.5 font-medium text-foreground">{validPages}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Colour</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {color ? "Colour" : "Black & White"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Sides</dt>
                  <dd className="mt-0.5 font-medium text-foreground">
                    {sides === "double" ? "Double-sided" : "Single-sided"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Copies</dt>
                  <dd className="mt-0.5 font-medium text-foreground">{copies}</dd>
                </div>
                <div>
                  <dt className="text-xs text-muted-foreground">Total</dt>
                  <dd className="mt-0.5 text-base font-semibold text-foreground">
                    {formatPKR(breakdown.total)}
                  </dd>
                </div>
              </dl>

              <div>
                <p className={LABEL}>Payment method</p>
                <div className="mt-2 grid gap-3 sm:grid-cols-3">
                  {PAYMENT_METHODS.map((pm) => (
                    <OptionCard
                      key={pm.id}
                      selected={paymentMethod === pm.id}
                      onClick={() => setPaymentMethod(pm.id)}
                      title={pm.name}
                      subtitle={pm.hint}
                      disabled={paying}
                    />
                  ))}
                </div>
                <p className="mt-2.5 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
                  <AlertIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Choose how you want to pay for this order.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <Button variant="outline" disabled={paying} onClick={() => setStep(2)}>
                  Back
                </Button>
                <Button
                  disabled={paying || validPages < 1}
                  onClick={handlePay}
                  className="px-5"
                >
                  {paying ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-primary-foreground/40 border-t-primary-foreground" />
                      Processing payment…
                    </>
                  ) : (
                    `Pay ${formatPKR(breakdown.total)}`
                  )}
                </Button>
              </div>
            </div>
          )}
        </Card>

        <Card
          className="h-fit p-5 lg:sticky lg:top-24"
          sticker="/stickers/envelope.png"
          stickerClassName="top-3 right-3 w-14 opacity-70"
        >
          <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Live price
          </p>
          {doc ? (
            <>
              <p className="mt-2 truncate text-sm font-medium text-foreground">{doc.fileName}</p>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Rate / page</span>
                  <span className="font-medium text-foreground">
                    {formatPKR(breakdown.ratePerPage)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Pages</span>
                  <span className="font-medium text-foreground">
                    {validPages > 0 ? validPages : "—"}
                  </span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <span>Copies</span>
                  <span className="font-medium text-foreground">× {copies}</span>
                </div>
                <div className="flex items-center justify-between border-t border-border pt-2 text-base font-semibold text-foreground">
                  <span>Total</span>
                  <span>{formatPKR(breakdown.total)}</span>
                </div>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-muted-foreground">
                {breakdown.modeLabel} · {breakdown.sidesLabel}
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm text-muted-foreground">
              Select or upload a document to see live pricing.
            </p>
          )}
        </Card>
      </div>
    </div>
  );
}
