import type { DocumentFormat } from "@/lib/types";

const FORMAT_STYLES: Record<DocumentFormat, string> = {
  pdf: "bg-rose-100 text-rose-600 ring-rose-200",
  docx: "bg-sky-100 text-sky-700 ring-sky-200",
  pptx: "bg-orange-100 text-orange-700 ring-orange-200",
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
