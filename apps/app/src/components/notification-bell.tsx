"use client";

import { useEffect, useState } from "react";
import { useStore } from "@/lib/store";
import { timeAgo } from "@/lib/format";
import { Card } from "./ui/card";

function BellIcon({ className }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.8}
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
      aria-hidden="true"
    >
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 8-3 8h18s-3-1-3-8" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </svg>
  );
}

const TONE_DOT: Record<"info" | "success" | "error", string> = {
  info: "bg-[#00A6D6]",
  success: "bg-emerald-500",
  error: "bg-rose-500",
};

export function NotificationBell({ variant = "light" }: { variant?: "light" | "sidebar" }) {
  const { notifications, markNotificationsRead } = useStore();
  const [open, setOpen] = useState(false);

  const unread = notifications.filter((item) => !item.read).length;

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-label={`Notifications${unread > 0 ? ` (${unread} unread)` : ""}`}
        title="Notifications"
        className={`relative grid h-8 w-8 shrink-0 place-items-center rounded-full border shadow-xs transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring ${
          variant === "sidebar"
            ? "border-white/15 bg-white/5 text-sidebar-foreground hover:border-primary/40 hover:bg-white/10"
            : "border-border bg-card text-muted-foreground hover:border-primary/40 hover:text-foreground"
        }`}
      >
        <BellIcon className="h-4 w-4" />
        {unread > 0 && (
          <span className="absolute -right-1 -top-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-[#00A6D6] px-1 text-[10px] font-bold leading-none text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <>
          <div
            className="fixed inset-0 z-[115]"
            aria-hidden="true"
            onClick={() => setOpen(false)}
          />
          <div className="fixed right-4 top-20 z-[120] w-[min(22rem,calc(100vw-2rem))]">
            <Card className="max-h-[70vh] overflow-hidden p-0 shadow-2xl">
              <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
                <h2 className="text-sm font-semibold text-foreground">Notifications</h2>
                {unread > 0 && (
                  <button
                    type="button"
                    onClick={markNotificationsRead}
                    className="text-xs font-medium text-primary underline underline-offset-4 hover:text-primary/80"
                  >
                    Mark all as read
                  </button>
                )}
              </div>
              {notifications.length === 0 ? (
                <p className="px-4 py-8 text-center text-sm text-muted-foreground">
                  No notifications yet.
                </p>
              ) : (
                <ul className="max-h-[60vh] divide-y divide-border overflow-y-auto">
                  {notifications.map((item) => (
                    <li
                      key={item.id}
                      className={`flex gap-3 px-4 py-3 ${item.read ? "" : "bg-secondary/50"}`}
                    >
                      <span
                        className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${TONE_DOT[item.tone]}`}
                      />
                      <div className="min-w-0 flex-1">
                        <p className="text-sm font-semibold text-foreground">{item.title}</p>
                        <p className="mt-0.5 text-xs leading-relaxed text-muted-foreground">
                          {item.message}
                        </p>
                        <p className="mt-1 text-[11px] text-muted-foreground">
                          {timeAgo(item.createdAt)}
                        </p>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </Card>
          </div>
        </>
      )}
    </>
  );
}
