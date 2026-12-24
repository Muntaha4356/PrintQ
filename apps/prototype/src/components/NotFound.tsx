import { Link } from "react-router-dom";
import { ArrowLeftIcon } from "./icons";

export function NotFound({ message, backTo, backLabel }: { message: string; backTo: string; backLabel: string }) {
  return (
    <div className="mx-auto max-w-md rounded-2xl border border-slate-200 bg-white p-8 text-center">
      <p className="text-lg font-semibold tracking-tight text-slate-900">Not found</p>
      <p className="mt-1 text-sm text-slate-500">{message}</p>
      <Link
        to={backTo}
        className="mt-5 inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
      >
        <ArrowLeftIcon className="h-4 w-4" />
        {backLabel}
      </Link>
    </div>
  );
}
