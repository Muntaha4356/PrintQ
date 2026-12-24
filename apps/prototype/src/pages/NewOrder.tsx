import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FormatBadge } from "../components/FormatBadge";
import { AlertIcon, ArrowLeftIcon, CheckIcon, FileIcon, UploadIcon } from "../components/icons";
import { formatFileSize, formatPKR } from "../lib/format";
import { priceBreakdown, RATES } from "../lib/pricing";
import { SAMPLE_DOCUMENTS } from "../lib/seed";
import { useStore } from "../lib/store";
import type { DocumentFormat, DocumentMeta, PaymentMethod, Sides } from "../lib/types";

const STEPS = ["Document", "Print settings", "Review & pay"];

const PAYMENT_METHODS: Array<{ id: PaymentMethod; name: string; hint: string }> = [
  { id: "easypaisa", name: "EasyPaisa", hint: "Mock wallet payment" },
  { id: "jazzcash", name: "JazzCash", hint: "Mock wallet payment" },
  { id: "card", name: "Debit / Credit Card", hint: "Mock card payment" },
];

const LABEL = "block text-xs font-semibold uppercase tracking-wide text-slate-500";
const PRIMARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-40";
const SECONDARY_BTN =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-40";

function StepIndicator({ step }: { step: number }) {
  return (
    <ol className="flex items-center gap-2 text-xs font-medium text-slate-500 sm:gap-3">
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
                    ? "bg-slate-900 text-white"
                    : "bg-slate-200 text-slate-500"
              }`}
            >
              {done ? <CheckIcon className="h-3 w-3" /> : index}
            </span>
            <span className={`whitespace-nowrap ${active ? "text-slate-900" : ""}`}>{label}</span>
            {index < STEPS.length && <span className="h-px flex-1 bg-slate-200" />}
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
          ? "border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-400"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <span>
        <span className="block text-sm font-medium text-slate-800">{title}</span>
        <span className="mt-0.5 block text-xs text-slate-400">{subtitle}</span>
      </span>
      <span
        className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
          selected ? "border-indigo-600 bg-indigo-600" : "border-slate-300"
        }`}
      >
        {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
      </span>
    </button>
  );
}

export default function NewOrder() {
  const { activeStudent, preferencesFor, createOrder, registerPreview } = useStore();
  const navigate = useNavigate();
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
      setUploadError("File is larger than the 25 MB demo limit.");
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
      navigate(`/student/orders/${order.id}`, { state: { justPaid: true } });
    }, 1000);
  };

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <div>
        <Link
          to="/student"
          className="inline-flex items-center gap-1.5 text-sm text-slate-500 transition hover:text-slate-800"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to dashboard
        </Link>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight sm:text-3xl">New print order</h1>
        <p className="mt-1 text-sm text-slate-500">
          Placing as {activeStudent.name} · {activeStudent.studentId}
        </p>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <StepIndicator step={step} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          {step === 1 && (
            <div className="space-y-5">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Choose a document</h2>
                <p className="mt-1 text-sm text-slate-500">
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
                          ? "border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-400"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <span
                        className={`grid h-10 w-10 shrink-0 place-items-center rounded-lg ${
                          selected ? "bg-indigo-600 text-white" : "bg-slate-100 text-slate-500"
                        }`}
                      >
                        <FileIcon className="h-5 w-5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-center gap-2">
                          <FormatBadge format={sample.format} />
                          {selected && <CheckIcon className="h-3.5 w-3.5 text-indigo-600" />}
                        </span>
                        <span className="mt-1 block truncate text-sm font-medium text-slate-800">
                          {sample.fileName}
                        </span>
                        <span className="mt-0.5 block text-xs text-slate-400">
                          {sample.pages} pages · {formatFileSize(sample.sizeKb)}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-slate-200" />
                </div>
                <div className="relative flex justify-center">
                  <span className="bg-white px-3 text-xs uppercase tracking-wide text-slate-400">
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
                  className="flex w-full flex-col items-center justify-center gap-2 rounded-xl border-2 border-dashed border-slate-300 px-4 py-6 text-center transition hover:border-indigo-400 hover:bg-indigo-50/40"
                >
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-slate-100 text-slate-500">
                    <UploadIcon className="h-5 w-5" />
                  </span>
                  <span className="text-sm font-medium text-slate-700">Upload a document</span>
                  <span className="text-xs text-slate-400">
                    PDF, DOCX or PPTX · up to 25 MB · kept in the browser for this demo
                  </span>
                </button>

                {doc && !doc.isSample && (
                  <div className="mt-3 flex items-center gap-3 rounded-xl border border-indigo-200 bg-indigo-50/50 px-3.5 py-3">
                    <FileIcon className="h-5 w-5 shrink-0 text-indigo-600" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-sm font-medium text-slate-800">
                        <FormatBadge format={doc.format} />
                        <span className="truncate">{doc.fileName}</span>
                      </p>
                      <p className="text-xs text-slate-500">
                        {formatFileSize(doc.sizeKb)} · uploaded just now
                      </p>
                    </div>
                    <CheckIcon className="h-4 w-4 shrink-0 text-indigo-600" />
                  </div>
                )}

                {uploadError && (
                  <p className="mt-2 text-xs font-medium text-rose-600">{uploadError}</p>
                )}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!doc}
                  onClick={() => setStep(2)}
                  className={PRIMARY_BTN}
                >
                  Continue
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Print settings</h2>
                <p className="mt-1 text-sm text-slate-500">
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
                  <div className="mt-2 inline-flex items-center rounded-xl border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setCopies((c) => Math.max(1, c - 1))}
                      disabled={copies <= 1}
                      aria-label="Decrease copies"
                      className="h-10 w-10 text-lg text-slate-600 transition hover:text-slate-900 disabled:opacity-30"
                    >
                      −
                    </button>
                    <span className="w-10 text-center text-sm font-semibold text-slate-900">
                      {copies}
                    </span>
                    <button
                      type="button"
                      onClick={() => setCopies((c) => Math.min(99, c + 1))}
                      disabled={copies >= 99}
                      aria-label="Increase copies"
                      className="h-10 w-10 text-lg text-slate-600 transition hover:text-slate-900 disabled:opacity-30"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className={LABEL} htmlFor="pages">
                    Pages in document
                  </label>
                  <input
                    id="pages"
                    type="number"
                    min={1}
                    max={999}
                    inputMode="numeric"
                    value={pagesInput}
                    onChange={(e) => setPagesInput(e.target.value)}
                    placeholder="e.g. 8"
                    className="mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                  />
                  <p className="mt-1.5 text-xs text-slate-400">
                    {doc?.isSample
                      ? "Sample document page count – adjust if you like."
                      : "Enter the page count of your file (auto-detection is planned for the backend)."}
                  </p>
                </div>
              </div>

              <div className="flex items-center justify-between gap-3">
                <button type="button" onClick={() => setStep(1)} className={SECONDARY_BTN}>
                  Back
                </button>
                <button
                  type="button"
                  disabled={validPages < 1}
                  onClick={() => setStep(3)}
                  className={PRIMARY_BTN}
                >
                  Review order
                </button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div>
                <h2 className="text-base font-semibold text-slate-900">Review & pay</h2>
                <p className="mt-1 text-sm text-slate-500">
                  Check your order details, then complete the mock payment.
                </p>
              </div>

              <dl className="grid gap-x-6 gap-y-3 rounded-xl border border-slate-200 bg-slate-50/60 p-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="text-xs text-slate-400">Document</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">{doc?.fileName ?? "—"}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Pages</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">{validPages}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Colour</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {color ? "Colour" : "Black & White"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Sides</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">
                    {sides === "double" ? "Double-sided" : "Single-sided"}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Copies</dt>
                  <dd className="mt-0.5 font-medium text-slate-800">{copies}</dd>
                </div>
                <div>
                  <dt className="text-xs text-slate-400">Total</dt>
                  <dd className="mt-0.5 text-base font-semibold text-slate-900">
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
                <p className="mt-2.5 flex items-start gap-1.5 text-xs leading-relaxed text-slate-400">
                  <AlertIcon className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                  Mock payment – no real money is charged. EasyPaisa / JazzCash sandbox integration is
                  planned later.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3">
                <button
                  type="button"
                  disabled={paying}
                  onClick={() => setStep(2)}
                  className={SECONDARY_BTN}
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={paying || validPages < 1}
                  onClick={handlePay}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {paying ? (
                    <>
                      <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                      Processing mock payment…
                    </>
                  ) : (
                    `Pay ${formatPKR(breakdown.total)} (mock)`
                  )}
                </button>
              </div>
            </div>
          )}
        </div>

        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 lg:sticky lg:top-24">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-400">Live price</p>
          {doc ? (
            <>
              <p className="mt-2 truncate text-sm font-medium text-slate-800">{doc.fileName}</p>
              <div className="mt-3 space-y-2 text-sm">
                <div className="flex items-center justify-between text-slate-600">
                  <span>Rate / page</span>
                  <span className="font-medium">
                    {formatPKR(breakdown.ratePerPage)}
                  </span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Pages</span>
                  <span className="font-medium">{validPages > 0 ? validPages : "—"}</span>
                </div>
                <div className="flex items-center justify-between text-slate-600">
                  <span>Copies</span>
                  <span className="font-medium">× {copies}</span>
                </div>
                <div className="flex items-center justify-between border-t border-slate-200 pt-2 text-base font-semibold text-slate-900">
                  <span>Total</span>
                  <span>{formatPKR(breakdown.total)}</span>
                </div>
              </div>
              <p className="mt-3 text-[11px] leading-relaxed text-slate-400">
                {breakdown.modeLabel} · {breakdown.sidesLabel}
              </p>
            </>
          ) : (
            <p className="mt-3 text-sm text-slate-400">
              Select or upload a document to see live pricing.
            </p>
          )}
        </aside>
      </div>
    </div>
  );
}
