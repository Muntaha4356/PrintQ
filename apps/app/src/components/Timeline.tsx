import { formatDateTime } from "@/lib/format";
import type { StatusEvent } from "@/lib/types";
import { STATUS_META, StatusPill } from "./StatusPill";

const BY_LABEL: Record<StatusEvent["by"], string> = {
  student: "Student",
  vendor: "Vendor",
  agent: "Print Agent",
  system: "System",
};

export function Timeline({ history }: { history: StatusEvent[] }) {
  return (
    <ol className="space-y-0">
      {history.map((event, index) => {
        const meta = STATUS_META[event.status];
        const isLatest = index === history.length - 1;
        return (
          <li key={`${event.at}-${index}`} className="flex gap-3">
            <div className="flex flex-col items-center">
              <span
                className={`mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full ${meta.dot} ${
                  isLatest ? `ring-4 ${meta.pill.split(" ")[0]}` : ""
                }`}
              />
              {index < history.length - 1 && <span className="w-px flex-1 bg-border" />}
            </div>
            <div className="pb-5">
              <div className="flex flex-wrap items-center gap-2">
                <StatusPill status={event.status} />
                <span className="text-xs text-muted-foreground">{formatDateTime(event.at)}</span>
                <span className="text-xs text-muted-foreground">· {BY_LABEL[event.by]}</span>
              </div>
              <p className="mt-1.5 text-sm leading-relaxed text-foreground/80">{event.note}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
