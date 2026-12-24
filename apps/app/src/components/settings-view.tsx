"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckIcon, LogOutIcon } from "./icons";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { useStore } from "@/lib/store";
import type { Role, Sides } from "@/lib/types";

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
        <p className="text-sm font-medium text-foreground">{label}</p>
        <p className="mt-0.5 text-sm text-muted-foreground">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={onChange}
        className={`relative mt-0.5 inline-flex h-6 w-11 shrink-0 items-center rounded-full transition ${
          checked ? "bg-primary" : "bg-muted"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-card shadow transition ${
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
          ? "border-primary bg-secondary/60 ring-1 ring-primary/40"
          : "border-border bg-card hover:border-primary/40"
      }`}
    >
      <span>
        <span className="block text-sm font-medium text-foreground">{title}</span>
        <span className="mt-0.5 block text-xs text-muted-foreground">{subtitle}</span>
      </span>
      <span
        className={`mt-0.5 grid h-4 w-4 shrink-0 place-items-center rounded-full border ${
          selected ? "border-primary bg-primary" : "border-border"
        }`}
      >
        {selected && <span className="h-1.5 w-1.5 rounded-full bg-primary-foreground" />}
      </span>
    </button>
  );
}

export function SettingsView({ role }: { role: Role }) {
  const {
    activeStudent,
    vendor,
    preferencesFor,
    updatePreferencesFor,
    updateVendorProfile,
    logout,
    resetDemo,
  } = useStore();
  const router = useRouter();
  const isStudent = role === "student";
  const accountName = isStudent ? activeStudent.name : vendor.shopName;
  const accountEmail = isStudent ? activeStudent.email : vendor.email;
  const userId = isStudent ? activeStudent.id : vendor.id;
  const preferences = preferencesFor(userId);

  const [printerName, setPrinterName] = useState(isStudent ? "" : vendor.printerName ?? "");
  const [printerSaved, setPrinterSaved] = useState(false);

  const handleLogout = () => {
    logout();
    router.push("/login");
  };

  const handleReset = () => {
    if (
      window.confirm(
        "Reset sample data and sign out? This restores the original accounts and orders.",
      )
    ) {
      resetDemo();
      router.push("/");
    }
  };

  const handlePrinterSave = () => {
    updateVendorProfile({ printerName });
    setPrinterSaved(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-primary">{isStudent ? "Student portal" : "Vendor console"}</p>
        <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">Settings</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          Notifications, print defaults and account controls. Preferences are saved automatically.
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-2">
        <Card
          className="p-5 sm:p-6"
          sticker="/stickers/pixie-dust.png"
          stickerClassName="top-3 right-3 w-14 opacity-75"
        >
          <h2 className="text-sm font-semibold text-foreground">Notifications</h2>
          <div className="mt-5 space-y-5">
            <ToggleRow
              checked={preferences.emailUpdates}
              onChange={() =>
                updatePreferencesFor(userId, { emailUpdates: !preferences.emailUpdates })
              }
              label="Email updates"
              description="Order confirmations and receipts sent to your inbox."
            />
            <ToggleRow
              checked={preferences.statusAlerts}
              onChange={() =>
                updatePreferencesFor(userId, { statusAlerts: !preferences.statusAlerts })
              }
              label="Order status alerts"
              description="Notify when an order is approved, printing, completed or rejected."
            />
          </div>
        </Card>

        {isStudent ? (
          <Card
            className="p-5 sm:p-6"
            sticker="/stickers/printer.png"
            stickerClassName="bottom-3 right-3 w-16 opacity-55"
          >
            <h2 className="text-sm font-semibold text-foreground">Print defaults</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Pre-filled automatically when you start a new print order.
            </p>

            <div className="mt-5 space-y-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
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
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Sides
                </p>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <OptionButton
                    selected={preferences.defaultSides === "single"}
                    onClick={() =>
                      updatePreferencesFor(userId, { defaultSides: "single" satisfies Sides })
                    }
                    title="Single-sided"
                    subtitle="One page per sheet"
                  />
                  <OptionButton
                    selected={preferences.defaultSides === "double"}
                    onClick={() =>
                      updatePreferencesFor(userId, { defaultSides: "double" satisfies Sides })
                    }
                    title="Double-sided"
                    subtitle="Two pages per sheet"
                  />
                </div>
              </div>

              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Copies
                </p>
                <div className="mt-2 inline-flex items-center rounded-xl border border-border bg-card">
                  <button
                    type="button"
                    aria-label="Decrease default copies"
                    onClick={() =>
                      updatePreferencesFor(userId, {
                        defaultCopies: Math.max(1, preferences.defaultCopies - 1),
                      })
                    }
                    disabled={preferences.defaultCopies <= 1}
                    className="h-10 w-10 text-lg text-muted-foreground transition hover:text-foreground disabled:opacity-30"
                  >
                    −
                  </button>
                  <span className="w-10 text-center text-sm font-semibold text-foreground">
                    {preferences.defaultCopies}
                  </span>
                  <button
                    type="button"
                    aria-label="Increase default copies"
                    onClick={() =>
                      updatePreferencesFor(userId, {
                        defaultCopies: Math.min(99, preferences.defaultCopies + 1),
                      })
                    }
                    disabled={preferences.defaultCopies >= 99}
                    className="h-10 w-10 text-lg text-muted-foreground transition hover:text-foreground disabled:opacity-30"
                  >
                    +
                  </button>
                </div>
              </div>
            </div>
          </Card>
        ) : (
          <Card
            className="p-5 sm:p-6"
            sticker="/stickers/printer.png"
            stickerClassName="bottom-3 right-3 w-16 opacity-55"
          >
            <h2 className="text-sm font-semibold text-foreground">Printing defaults</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Shown in the sidebar and used for print-agent jobs.
            </p>
            <div className="mt-5">
              <label
                htmlFor="settings-printer"
                className="block text-xs font-semibold uppercase tracking-wide text-muted-foreground"
              >
                Connected printer
              </label>
              <div className="mt-2 flex gap-2">
                <Input
                  id="settings-printer"
                  value={printerName}
                  placeholder="e.g. Lab LaserJet 1020"
                  onChange={(e) => {
                    setPrinterName(e.target.value);
                    setPrinterSaved(false);
                  }}
                />
                <Button type="button" onClick={handlePrinterSave} className="shrink-0">
                  Save
                </Button>
              </div>
              {printerSaved && (
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                  <CheckIcon className="h-3.5 w-3.5" />
                  Printer updated
                </p>
              )}
              <p className="mt-1.5 text-xs text-muted-foreground">
                The Print Agent on the vendor computer will target this printer.
              </p>
            </div>
          </Card>
        )}
      </div>

      <Card
        className="p-5 sm:p-6"
        sticker="/stickers/pixie-dust-bottle.png"
        stickerClassName="bottom-3 right-3 w-14 opacity-65"
      >
        <h2 className="text-sm font-semibold text-foreground">Account</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Signed in as {accountName} ({accountEmail}). This build stores everything locally in your
          browser until the backend is connected.
        </p>
        <div className="mt-5 flex flex-wrap gap-3">
          <Button type="button" variant="outline" onClick={handleLogout}>
            <LogOutIcon className="h-4 w-4" />
            Log out
          </Button>
          <Button type="button" variant="outline" onClick={handleReset} className="border-destructive/30 text-destructive hover:bg-destructive/10 hover:text-destructive">
            Reset sample data
          </Button>
        </div>
      </Card>
    </div>
  );
}
