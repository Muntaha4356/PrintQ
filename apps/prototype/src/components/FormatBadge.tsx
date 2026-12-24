import type { DocumentFormat } from "../lib/types";

const FORMAT_STYLES: Record<DocumentFormat, string> = {
  pdf: "bg-rose-50 text-rose-600 ring-rose-200",
  docx: "bg-sky-50 text-sky-600 ring-sky-200",
  pptx: "bg-orange-50 text-orange-600 ring-orange-200",
};

export function FormatBadge({ format }: { format: DocumentFormat }) {
  return (
    <span
      className={`inline-flex items-center rounded-md px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide ring-1 ring-inset ${FORMAT_STYLES[format]}`}
    >
      {format}
    </span>
  );
}
