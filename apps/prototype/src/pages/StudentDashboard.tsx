import { Link } from "react-router-dom";
import { FormatBadge } from "../components/FormatBadge";
import { StatusPill } from "../components/StatusPill";
import { ChevronRightIcon, FileIcon } from "../components/icons";
import { formatPKR, formatPresetOptions, timeAgo } from "../lib/format";
import { useStore } from "../lib/store";

function StatBox({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tracking-tight ${tone}`}>{value}</p>
    </div>
  );
}

export default function StudentDashboard() {
  const { state, activeStudent } = useStore();

  const myOrders = state.orders
    .filter((o) => o.studentId === activeStudent.id)
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));

  const activeCount = myOrders.filter((o) =>
    ["paid", "approved", "printing"].includes(o.status),
  ).length;
  const completedCount = myOrders.filter((o) => o.status === "completed").length;
  const totalSpent = myOrders
    .filter((o) => o.status !== "rejected")
    .reduce((sum, o) => sum + o.total, 0);

  return (
    <div className="space-y-7">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-indigo-600">Student dashboard</p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">
            Hi, {activeStudent.name.split(" ")[0]}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {activeStudent.email} · {activeStudent.studentId}
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Link
            to="/student/orders"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-600 transition hover:border-slate-300 hover:text-slate-900"
          >
            Order history
          </Link>
          <Link
            to="/student/new"
            className="inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
          >
            New print order
            <ChevronRightIcon className="h-4 w-4" />
          </Link>
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatBox label="Active orders" value={String(activeCount)} tone="text-slate-900" />
        <StatBox label="Completed" value={String(completedCount)} tone="text-emerald-600" />
        <StatBox label="Total spent" value={formatPKR(totalSpent)} tone="text-slate-900" />
      </div>

      <section>
        <div className="flex items-center justify-between">
          <h2 className="text-base font-semibold text-slate-900">My orders</h2>
          <span className="text-xs text-slate-400">{myOrders.length} total</span>
        </div>

        {myOrders.length === 0 ? (
          <div className="mt-4 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center">
            <p className="text-sm font-medium text-slate-700">No orders yet</p>
            <p className="mt-1 text-sm text-slate-500">
              Create your first print order to see it tracked here.
            </p>
            <Link
              to="/student/new"
              className="mt-4 inline-flex items-center gap-2 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-indigo-500"
            >
              Start a print order
            </Link>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            {myOrders.map((order) => (
              <Link
                key={order.id}
                to={`/student/orders/${order.id}`}
                className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 transition hover:border-indigo-200 hover:shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5"
              >
                <div className="flex min-w-0 items-start gap-3">
                  <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-slate-100 text-slate-500">
                    <FileIcon className="h-5 w-5" />
                  </span>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="truncate text-sm font-semibold text-slate-900">
                        {order.document.fileName}
                      </span>
                      <FormatBadge format={order.document.format} />
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {order.code} · {timeAgo(order.createdAt)}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">
                      {formatPresetOptions(
                        order.options.pages,
                        order.options.color,
                        order.options.sides,
                        order.options.copies,
                      )}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center justify-between gap-4 sm:justify-end">
                  <div className="text-right">
                    <p className="text-sm font-semibold text-slate-900">{formatPKR(order.total)}</p>
                    <div className="mt-1 flex justify-end">
                      <StatusPill status={order.status} />
                    </div>
                  </div>
                  <ChevronRightIcon className="h-4 w-4 text-slate-400" />
                </div>
              </Link>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
