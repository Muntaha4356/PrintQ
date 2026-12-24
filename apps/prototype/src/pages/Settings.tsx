import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { CheckIcon, LogOutIcon } from "../components/icons";
import { useStore } from "../lib/store";
import type { Sides } from "../lib/types";

function ToggleRow({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: () => void;
  label: string;
  description: string;
}) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="text-sm font-medium text-slate-800">{label}</p>
        <p className="mt-0.5 text-sm text-slate-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          checked ? "bg-indigo-600" : "bg-slate-300"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow transition ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

function OptionButton({
  selected,
  onClick,
  title,
  subtitle,
}: {
  selected: boolean;
  onClick: () => void;
  title: string;
  subtitle: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`flex items-start justify-between gap-3 rounded-xl border p-3.5 text-left transition ${
        selected
          ? "border-indigo-500 bg-indigo-50/50 ring-1 ring-indigo-400"
          : "border-slate-200 hover:border-slate-300"
      }`}
    >
      <span>
        <span className="block text-sm font-medium text-slate-800">{title}</span>
        <span className="mt-0.5 block text-xs text-slate-400">{subtitle}</span>
      </span>
      <span
        className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
          selected ? "border-indigo-600 bg-indigo-600" : "border-slate-300"
        }`}
      >
        {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
      </span>
    </button>
  );
}

export default function Settings() {
  const {
    activeStudent,
    vendor,
    preferencesFor,
    updatePreferencesFor,
    updateVendorProfile,
    logout,
    resetDemo,
  } = useStore();
  const navigate = useNavigate();
  const location = useLocation();
  const isStudent = !location.pathname.startsWith("/vendor");
  const accountName = isStudent ? activeStudent.name : vendor.shopName;
  const accountEmail = isStudent ? activeStudent.email : vendor.email;
  const userId = isStudent ? activeStudent.id : vendor.id;
  const preferences = preferencesFor(userId);

  const [printerName, setPrinterName] = useState(isStudent ? "" : vendor.printerName ?? "");
  const [printerSaved, setPrinterSaved] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/login", { replace: true });
  };

  const handleReset = () => {
    if (window.confirm("Reset prototype demo data and sign out? This restores the sample accounts and orders.")) {
      resetDemo();
      navigate("/", { replace: true });
    }
  };

  const handlePrinterSave = () => {
    updateVendorProfile({ printerName });
    setPrinterSaved(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className={`text-sm font-medium ${isStudent ? "text-indigo-600" : "text-emerald-600"}`}>
          {isStudent ? "Student portal" : "Vendor console"}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-slate-500">
          Notifications, print defaults and account controls. Preferences are saved automatically.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
          <h2 className="text-sm font-semibold text-slate-900">Notifications</h2>
          <div className="mt-5 space-y-5">
            <ToggleRow
              checked={preferences.emailUpdates}
              onChange={() => updatePreferencesFor(userId, { emailUpdates: !preferences.emailUpdates })}
              label="Email updates"
              description="Order confirmations and receipts sent to your inbox (mock)."
            />
            <ToggleRow
              checked={preferences.statusAlerts}
              onChange={() => updatePreferencesFor(userId, { statusAlerts: !preferences.statusAlerts })}
              label="Order status alerts"
              description="Notify when an order is approved, printing, completed or rejected."
            />
          </div>
        </section>

        {isStudent ? (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-slate-900">Print defaults</h2>
            <p className="mt-1 text-sm text-slate-500">
              Pre-filled automatically when you start a new print order.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Colour mode
                </p>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <OptionButton
                    selected={!preferences.defaultColor}
                    onClick={() => updatePreferencesFor(userId, { defaultColor: false })}
                    title="Black & White"
                    subtitle="Economical campus printing"
                  />
                  <OptionButton
                    selected={preferences.defaultColor}
                    onClick={() => updatePreferencesFor(userId, { defaultColor: true })}
                    title="Colour"
                    subtitle="Slides and project covers"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">Sides</p>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <OptionButton
                    selected={preferences.defaultSides === "single"}
                    onClick={() => updatePreferencesFor(userId, { defaultSides: "single" satisfies Sides })}
                    title="Single-sided"
                    subtitle="One page per sheet"
                  />
                  <OptionButton
                    selected={preferences.defaultSides === "double"}
                    onClick={() => updatePreferencesFor(userId, { defaultSides: "double" satisfies Sides })}
                    title="Double-sided"
                    subtitle="Two pages per sheet"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Copies
                </p>
                <div className="mt-2 inline-flex items-center rounded-xl border border-slate-200">
                  <button
                    type="button"
                    aria-label="Decrease default copies"
                    onClick={() =>
                      updatePreferencesFor(userId, { defaultCopies: Math.max(1, preferences.defaultCopies - 1) })
                    }
                    disabled={preferences.defaultCopies <= 1}
                    className="h-10 w-10 text-lg text-slate-600 transition hover:text-slate-900 disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-slate-900">
                    {preferences.defaultCopies}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase default copies"
                    onClick={() =>
                      updatePreferencesFor(userId, { defaultCopies: Math.min(99, preferences.defaultCopies + 1) })
                    }
                    disabled={preferences.defaultCopies >= 99}
                    className="h-10 w-10 text-lg text-slate-600 transition hover:text-slate-900 disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </section>
        ) : (
          <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
            <h2 className="text-sm font-semibold text-slate-900">Printing defaults</h2>
            <p className="mt-1 text-sm text-slate-500">
              Shown in the sidebar and used for print-agent jobs.
            </p>
            <div className="mt-5">
              <label
                htmlFor="settings-printer"
                className="block text-xs font-semibold uppercase tracking-wide text-slate-500"
              >
                Connected printer
              </label>
              <div className="mt-2 flex gap-2">
                <input
                  id="settings-printer"
                  type="text"
                  value={printerName}
                  onChange={(e) => {
                    setPrinterName(e.target.value);
                    setPrinterSaved(false);
                  }}
                  placeholder="e.g. Lab LaserJet 1020"
                  className="w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
                />
                <button
                  type="button"
                  onClick={handlePrinterSave}
                  className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
                >
                  Save
                </button>
              </div>
              {printerSaved && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                  <CheckIcon className="h-3.5 w-3.5" />
                  Printer updated
                </p>
              )}
              <p className="mt-1.5 text-xs text-slate-400">
                The Print Agent on the vendor computer will target this printer.
              </p>
            </div>
          </section>
        )}
      </div>

      <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <h2 className="text-sm font-semibold text-slate-900">Account</h2>
        <p className="mt-1 text-sm text-slate-500">
          Signed in as {accountName} ({accountEmail}). This prototype stores everything locally in
          your browser.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:border-slate-300 hover:text-slate-900"
          >
            <LogOutIcon className="h-4 w-4" />
            Log out
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-2 rounded-xl border border-rose-200 bg-white px-4 py-2.5 text-sm font-medium text-rose-600 transition hover:bg-rose-50"
          >
            Reset demo data
          </button>
        </div>
      </section>
    </div>
  );
}
