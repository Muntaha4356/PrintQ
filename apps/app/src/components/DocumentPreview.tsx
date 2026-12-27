"use client";

import { useEffect, useState } from "react";
import { api, documentPreviewUrl } from "@/lib/api";
import type { DocumentMeta } from "@/lib/types";

const LINE_WIDTHS = [92, 78, 86, 64, 95, 72, 88, 56, 90, 74, 82, 68];

function PreviewPage({ document }: { document: DocumentMeta }) {
  const isSlide = document.format === "pptx";
  return (
    <div className="flex h-full w-full items-center justify-center rounded-xl border border-border bg-secondary/40 p-4">
      <div
        className={`flex h-full w-full max-w-[320px] flex-col rounded-md bg-card p-5 shadow-sm ring-1 ring-border ${
          isSlide ? "max-h-[220px]" : ""
        }`}
      >
        <div className="mb-4 flex items-start justify-between gap-2 border-b border-border pb-2">
          <span className="truncate text-[11px] font-semibold text-foreground">
            {document.fileName}
          </span>
          <span className="shrink-0 rounded bg-secondary px-1.5 py-0.5 text-[9px] font-medium uppercase tracking-wide text-muted-foreground">
            Preview
          </span>
        </div>
        <div className="space-y-2.5">
          {LINE_WIDTHS.slice(0, 8).map((width, i) => (
            <div
              key={i}
              className={`${i === 0 ? "h-2.5 bg-border" : "h-1.5 bg-secondary"} rounded-full`}
              style={{ width: `${i === 0 ? 55 : width}%` }}
            />
          ))}
        </div>
        <div className="mt-auto pt-4 text-center text-[10px] text-muted-foreground">
          Page 1 of {document.pages}
        </div>
      </div>
    </div>
  );
}

export function DocumentPreview({ document }: { document: DocumentMeta }) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    if (document.format !== "pdf" || !document.id) {
      setUrl(null);
      setFailed(false);
      return;
    }

    let cancelled = false;
    let objectUrl: string | null = null;
    setUrl(null);
    setFailed(false);

    api
      .getPreviewToken(document.id)
      .then(async ({ token }) => {
        const response = await fetch(documentPreviewUrl(document.id, token));
        if (!response.ok) throw new Error("Preview request failed");
        const blob = await response.blob();
        // Force a PDF blob so the iframe renders inline even if the backend
        // sends Content-Disposition: attachment (which browsers download).
        const pdfBlob = blob.type.includes("pdf")
          ? blob
          : new Blob([await blob.arrayBuffer()], { type: "application/pdf" });
        if (cancelled) return;
        objectUrl = URL.createObjectURL(pdfBlob);
        setUrl(objectUrl);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });

    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
    };
  }, [document.id, document.format]);

  if (url && document.format === "pdf") {
    return (
      <div className="space-y-2">
        <iframe
          title={`Preview of ${document.fileName}`}
          src={url}
          className="h-[420px] w-full rounded-xl border border-border bg-card"
        />
        <p className="text-xs text-muted-foreground">Showing the uploaded PDF file.</p>
      </div>
    );
  }

  if (document.format === "pdf" && !failed) {
    return (
      <div className="flex h-[420px] items-center justify-center rounded-xl border border-border bg-secondary/40">
        <span className="h-6 w-6 animate-spin rounded-full border-2 border-primary/30 border-t-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-2">
      <div className="h-[420px]">
        <PreviewPage document={document} />
      </div>
      <p className="text-xs text-muted-foreground">
        {failed
          ? "Could not load the PDF preview. The document may no longer be available."
          : "Document preview – DOCX/PPTX conversion is handled by the backend and print agent."}
      </p>
    </div>
  );
}
