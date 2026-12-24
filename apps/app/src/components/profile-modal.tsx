"use client";

import { useEffect, useState, type FormEvent } from "react";
import { createPortal } from "react-dom";
import { CheckIcon, XIcon } from "./icons";
import { SparkleField } from "./sparkle-field";
import { UserAvatar } from "./user-avatar";
import { defaultAvatarFor } from "@/lib/avatars";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { useStore } from "@/lib/store";

const LABEL = "block text-xs font-semibold uppercase tracking-wide text-muted-foreground";

export function ProfileModal({
  isStudent,
  onClose,
}: {
  isStudent: boolean;
  onClose: () => void;
}) {
  const { activeStudent, vendor, updateStudentProfile, updateVendorProfile } = useStore();

  const [name, setName] = useState(isStudent ? activeStudent.name : vendor.name);
  const [studentId, setStudentId] = useState(isStudent ? activeStudent.studentId : "");
  const [department, setDepartment] = useState(isStudent ? activeStudent.department ?? "" : "");
  const [shopName, setShopName] = useState(isStudent ? "" : vendor.shopName);
  const [printerName, setPrinterName] = useState(isStudent ? "" : vendor.printerName ?? "");
  const [phone, setPhone] = useState(isStudent ? activeStudent.phone ?? "" : vendor.phone ?? "");
  const [saved, setSaved] = useState(false);

  const email = isStudent ? activeStudent.email : vendor.email;
  const initials = isStudent ? activeStudent.initials : vendor.initials;
  const displayName = isStudent ? activeStudent.name : vendor.shopName;
  const avatar = (isStudent ? activeStudent.avatar : vendor.avatar) ?? defaultAvatarFor(isStudent);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  const touch = () => setSaved(false);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (isStudent) {
      updateStudentProfile({ name, studentId, department, phone });
    } else {
      updateVendorProfile({ name, shopName, phone, printerName });
    }
    setSaved(true);
  };

  const modal = (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 sm:p-6">
      <div className="absolute inset-0 bg-foreground/45 backdrop-blur-sm" onClick={onClose} />

      <Card className="page-slide-enter relative z-10 max-h-[92vh] w-full max-w-2xl overflow-y-auto border-border/80 p-0 shadow-2xl">
        {/* Decorative banner with sparkles + stickers */}
        <div className="relative h-28 overflow-hidden bg-gradient-to-br from-primary via-[oklch(0.46_0.085_48)] to-secondary/80 sm:h-32">
          <SparkleField className="opacity-90" />
          <img
            src="/stickers/botanical-sprig.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute -left-6 -top-6 w-32 rotate-6 select-none opacity-80 saturate-[0.85]"
          />
          <img
            src="/stickers/fairy.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-16 top-4 w-16 select-none opacity-95 drop-shadow-md sm:w-20"
          />
          <img
            src="/stickers/pixie-dust.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-3 top-2 w-14 select-none opacity-75 sm:w-16"
          />
          <img
            src="/stickers/fairy-wings.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute left-20 bottom-1 w-12 select-none opacity-80 saturate-[0.85]"
          />
          <img
            src="/stickers/pixie-dust-bottle.png"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-36 top-6 hidden w-10 select-none opacity-75 sm:block"
          />
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close profile dialog"
          className="absolute right-4 top-4 z-20 grid h-9 w-9 place-items-center rounded-full border border-card/40 bg-card/20 text-primary-foreground backdrop-blur transition hover:bg-card/35"
        >
          <XIcon className="h-4 w-4" />
        </button>

        <div className="relative px-6 pb-6 sm:px-8 sm:pb-8">
          <div className="relative z-30 -mt-11 flex flex-col items-center gap-3 text-center sm:flex-row sm:items-end sm:text-left">
            <UserAvatar
              src={avatar}
              alt={displayName}
              size="xl"
              initials={initials}
              className="z-30 border-4 border-card ring-4 ring-card"
            />
            <div className="pb-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">
                {isStudent ? "Student account" : "Vendor account"}
              </p>
              <h2 className="font-serif text-2xl font-bold tracking-tight text-foreground">
                Edit profile
              </h2>
              <p className="mt-0.5 text-xs text-muted-foreground">
                {displayName} · {email}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="mt-6 space-y-5">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className={LABEL} htmlFor="modal-name">
                  {isStudent ? "Full name" : "Contact person"}
                </label>
                <Input
                  id="modal-name"
                  className="mt-2"
                  value={name}
                  onChange={(e) => {
                    setName(e.target.value);
                    touch();
                  }}
                />
              </div>

              {isStudent ? (
                <>
                  <div>
                    <label className={LABEL} htmlFor="modal-student-id">
                      Student ID
                    </label>
                    <Input
                      id="modal-student-id"
                      className="mt-2"
                      value={studentId}
                      onChange={(e) => {
                        setStudentId(e.target.value);
                        touch();
                      }}
                    />
                  </div>
                  <div>
                    <label className={LABEL} htmlFor="modal-department">
                      Department
                    </label>
                    <Input
                      id="modal-department"
                      className="mt-2"
                      value={department}
                      placeholder="e.g. BS Computer Science"
                      onChange={(e) => {
                        setDepartment(e.target.value);
                        touch();
                      }}
                    />
                  </div>
                </>
              ) : (
                <>
                  <div>
                    <label className={LABEL} htmlFor="modal-shop">
                      Shop name
                    </label>
                    <Input
                      id="modal-shop"
                      className="mt-2"
                      value={shopName}
                      onChange={(e) => {
                        setShopName(e.target.value);
                        touch();
                      }}
                    />
                  </div>
                  <div>
                    <label className={LABEL} htmlFor="modal-printer">
                      Connected printer
                    </label>
                    <Input
                      id="modal-printer"
                      className="mt-2"
                      value={printerName}
                      placeholder="e.g. Lab LaserJet 1020"
                      onChange={(e) => {
                        setPrinterName(e.target.value);
                        touch();
                      }}
                    />
                  </div>
                </>
              )}

              <div>
                <label className={LABEL} htmlFor="modal-phone">
                  Phone
                </label>
                <Input
                  id="modal-phone"
                  className="mt-2"
                  type="tel"
                  value={phone}
                  placeholder="+92 300 1234567"
                  onChange={(e) => {
                    setPhone(e.target.value);
                    touch();
                  }}
                />
              </div>
            </div>

            <div>
              <label className={LABEL} htmlFor="modal-email">
                Email address
              </label>
              <Input
                id="modal-email"
                className="mt-2"
                type="email"
                value={email}
                disabled
                readOnly
              />
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-border/70 pt-4">
              {saved ? (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                  <CheckIcon className="h-3.5 w-3.5" />
                  Profile updated
                </span>
              ) : (
                <span className="text-xs text-muted-foreground">
                  Changes are saved to your account.
                </span>
              )}
              <div className="flex gap-2">
                <Button type="button" variant="outline" onClick={onClose}>
                  Cancel
                </Button>
                <Button type="submit">Save changes</Button>
              </div>
            </div>
          </form>
        </div>
      </Card>
    </div>
  );

  if (typeof document === "undefined") return null;
  return createPortal(modal, document.body);
}
