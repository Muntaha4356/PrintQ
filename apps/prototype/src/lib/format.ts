export function formatPKR(amount: number): string {
  return `Rs. ${amount.toLocaleString("en-PK")}`;
}

export function formatDateTime(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleString("en-PK", {
    day: "numeric",
    month: "short",
    hour: "numeric",
    minute: "2-digit",
  });
}

export function timeAgo(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const minutes = Math.floor(diffMs / 60000);
  if (minutes < 1) return "just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days === 1 ? "" : "s"} ago`;
}

export function formatFileSize(sizeKb: number): string {
  return sizeKb >= 1024 ? `${(sizeKb / 1024).toFixed(1)} MB` : `${sizeKb} KB`;
}

export function formatPresetOptions(pages: number, color: boolean, sides: "single" | "double", copies: number): string {
  const mode = color ? "Colour" : "B&W";
  const sideLabel = sides === "double" ? "Double-sided" : "Single-sided";
  return `${mode} · ${sideLabel} · ${copies} ${copies === 1 ? "copy" : "copies"} · ${pages} pages`;
}

export const PAYMENT_LABELS: Record<"easypaisa" | "jazzcash" | "card", string> = {
  easypaisa: "EasyPaisa",
  jazzcash: "JazzCash",
  card: "Debit / Credit Card",
};
