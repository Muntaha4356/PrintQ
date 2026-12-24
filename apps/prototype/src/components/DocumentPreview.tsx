import { useStore } from "../lib/store";
import type { DocumentMeta } from "../lib/types";

const LINE_WIDTHS = [92, 78, 86, 64, 95, 72, 88, 56, 90, 74, 82, 68];

function MockPage({ document }: { document: DocumentMeta }) {
  const isSlide = document.format === "pptx";
  return (
    <div className="flex h-full w-full items-center justify-center rounded-xl border border-slate-200 bg-slate-100 p-4">
      <div
        className={`flex h-full w-full max-w-[320px] flex-col rounded-md bg-white p-5 shadow-sm ring-1 ring-slate-200 ${
          isSlide ? "max-h-[220px]" : ""
        }`}
      >
        <div className="mb-4 flex items-start justify-between gap-2 border-b border-slate-100 pb-2">
          <span className="truncate text-[11px] font-semibold text-slate-700">
            {document.fileName}
          </span>
          <span className="shrink-0 rounded bg-slate-100 px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-slate-400">
            Mock preview
          </span>
        </div>
        <div className="space-y-2.5">
          {LINE_WIDTHS.slice(0, 8).map((width, i) => (
            <div
              key={i}
              className={`${i === 0 ? "h-2.5 bg-slate-300" : "h-1.5 bg-slate-200"} rounded-full`}
              style={{ width: `${i === 0 ? 55 : width}%` }}
            />
          ))}
        </div>
        <div className="mt-auto pt-4 text-center text-[10px] text-slate-400">
          Page 1 of {document.pages}
        </div>
      </div>
    </div>
  );
}

export function DocumentPreview({ document }: { document: DocumentMeta }) {
  const { previewUrls } = useStore();
  const url = previewUrls[document.id];

  if (url && document.format === "pdf") {
    return (
      <div className="space-y-2">
        <iframe
          title={`Preview of ${document.fileName}`}
          src={url}
          className="h-[420px] w-full rounded-xl border border-slate-200 bg-white"
        />
        <p className="text-xs text-slate-400">
          Showing the uploaded PDF file (in-session preview).
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="h-[420px]">
        <MockPage document={document} />
      </div>
      <p className="text-xs text-slate-400">
        Mock document preview – the real preview (and DOCX/PPTX conversion) comes with the backend
        and print agent.
      </p>
    </div>
  );
}
