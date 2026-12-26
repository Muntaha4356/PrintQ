import type { DocumentFormat } from "@/lib/types";

const FORMAT_STYLES: Record<DocumentFormat, string> = {
  pdf: "bg-[#FBF0D2] text-[#6B4A0F] ring-[#F2B84B]/40",
  docx: "bg-[#E7F6FC] text-[#0A5570] ring-[#00A6D6]/35",
  pptx: "bg-[#ECEDEA] text-[#14151A] ring-[#14151A]/20",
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
