"use client";

import { useState, type FormEvent } from "react";
import { CheckIcon } from "./icons";
import { SparkleField } from "./sparkle-field";
import { UserAvatar } from "./user-avatar";
import { BOY_AVATARS, GIRL_AVATARS, defaultAvatarFor } from "@/lib/avatars";
import { Button } from "./ui/button";
import { Card } from "./ui/card";
import { Input } from "./ui/input";
import { formatPKR } from "@/lib/format";
import { useStore } from "@/lib/store";
import type { Role } from "@/lib/types";

const LABEL = "block text-xs font-semibold uppercase tracking-wide text-muted-foreground";

function StatCard({ label, value, sticker }: { label: string; value: string; sticker: string }) {
  return (
    <Card className="p-4" sticker={sticker} stickerClassName="bottom-2 right-2 w-12 opacity-75">
      <p className="text-xs font-medium text-muted-foreground">{label}</p>
      <p className="mt-1 text-2xl font-semibold tracking-tight text-foreground">{value}</p>
    </Card>
  );
}

function AvatarOption({
  src,
  label,
  selected,
  onClick,
}: {
  src: string;
  label: string;
  selected: boolean;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={label}
      aria-pressed={selected}
      title={label}
      className={`relative rounded-full transition duration-200 hover:-translate-y-0.5 focus-visible:outline-none ${
        selected ? "ring-4 ring-primary/60 ring-offset-2 ring-offset-card" : ""
      }`}
    >
      <UserAvatar
        src={src}
        alt={label}
        size="lg"
        className={selected ? "ring-4 ring-primary/60" : "ring-2 ring-card"}
      />
      {selected && (
        <span className="absolute -bottom-0.5 -right-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-card bg-primary text-primary-foreground shadow-xs">
          <CheckIcon className="h-3 w-3" />
        </span>
      )}
    </button>
  );
}

export function ProfilePage({ role }: { role: Role }) {
  const { state, activeStudent, vendor, updateStudentProfile, updateVendorProfile } = useStore();
  const isStudent = role === "student";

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

  const handleAvatarSelect = (nextAvatar: string) => {
    if (isStudent) {
      updateStudentProfile({ avatar: nextAvatar });
    } else {
      updateVendorProfile({ avatar: nextAvatar });
    }
    setSaved(false);
  };

  const orders = state.orders.filter((order) =>
    isStudent ? order.studentId === activeStudent.id : true,
  );
  const completed = orders.filter((order) => order.status === "completed").length;
  const totalValue = orders
    .filter((order) => order.status !== "rejected")
    .reduce((sum, order) => sum + order.total, 0);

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

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm font-semibold text-primary">
          {isStudent ? "Student portal" : "Vendor console"}
        </p>
        <h1 className="mt-1 font-serif text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
          Profile
        </h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isStudent
            ? "Your student details used for print orders and pickup."
            : "Shop details and printer configuration shown to students."}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="h-fit space-y-5">
          <Card className="relative overflow-hidden p-0">
            <div className="relative h-28 overflow-hidden bg-gradient-to-br from-primary via-[oklch(0.46_0.085_48)] to-secondary/80">
              <SparkleField className="opacity-90" />
              <img
                src="/stickers/botanical-sprig.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute -left-5 -top-5 w-28 rotate-6 select-none opacity-80 saturate-[0.85]"
              />
              <img
                src="/stickers/fairy.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-5 top-3 w-14 select-none opacity-95 drop-shadow-md"
              />
              <img
                src="/stickers/fairy-wings.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute left-16 bottom-1 w-12 select-none opacity-75 saturate-[0.85]"
              />
              <img
                src="/stickers/pixie-dust-bottle.png"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute right-24 top-2 w-8 select-none opacity-70"
              />
            </div>
            <div className="px-5 pb-6 text-center">
              <div className="relative z-30 -mt-11 flex justify-center">
                <UserAvatar
                  src={avatar}
                  alt={displayName}
                  size="hero"
                  initials={initials}
                  className="z-30 border-4 border-card ring-4 ring-card"
                />
              </div>
              <p className="mt-3 text-base font-semibold text-foreground">{displayName}</p>
              <p className="mt-0.5 text-sm text-muted-foreground">{email}</p>
              <span className="mt-3 inline-flex rounded-full bg-secondary/70 px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide text-secondary-foreground ring-1 ring-inset ring-border">
                {isStudent ? "Student account" : "Vendor account"}
              </span>
            </div>
          </Card>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <StatCard
              label={isStudent ? "Orders placed" : "Orders handled"}
              value={String(orders.length)}
              sticker="/stickers/checklist.png"
            />
            <StatCard label="Completed" value={String(completed)} sticker="/stickers/coffee.png" />
            <StatCard
              label={isStudent ? "Total spent" : "Order value"}
              value={formatPKR(totalValue)}
              sticker="/stickers/envelope.png"
            />
          </div>
        </div>

        <Card
          className="p-5 sm:p-6"
          sticker={isStudent ? "/stickers/laptop.png" : "/stickers/printer.png"}
          stickerClassName="bottom-3 right-3 w-16 opacity-55"
        >
          <form onSubmit={handleSubmit}>
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-foreground">
                {isStudent ? "Personal details" : "Shop details"}
              </h2>
              {saved && (
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600">
                  <CheckIcon className="h-3.5 w-3.5" />
                  Profile updated
                </span>
              )}
            </div>

            <div className="mt-5 grid gap-5 sm:grid-cols-2">
              <div>
                <label className={LABEL} htmlFor="profile-name">
                  {isStudent ? "Full name" : "Contact person"}
                </label>
                <Input
                  id="profile-name"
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
                    <label className={LABEL} htmlFor="profile-student-id">
                      Student ID
                    </label>
                    <Input
                      id="profile-student-id"
                      className="mt-2"
                      value={studentId}
                      onChange={(e) => {
                        setStudentId(e.target.value);
                        touch();
                      }}
                    />
                  </div>
                  <div>
                    <label className={LABEL} htmlFor="profile-department">
                      Department
                    </label>
                    <Input
                      id="profile-department"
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
                    <label className={LABEL} htmlFor="profile-shop">
                      Shop name
                    </label>
                    <Input
                      id="profile-shop"
                      className="mt-2"
                      value={shopName}
                      onChange={(e) => {
                        setShopName(e.target.value);
                        touch();
                      }}
                    />
                  </div>
                  <div>
                    <label className={LABEL} htmlFor="profile-printer">
                      Connected printer
                    </label>
                    <Input
                      id="profile-printer"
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
                <label className={LABEL} htmlFor="profile-phone">
                  Phone
                </label>
                <Input
                  id="profile-phone"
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

              <div>
                <label className={LABEL} htmlFor="profile-email">
                  Email address
                </label>
                <Input
                  id="profile-email"
                  className="mt-2"
                  type="email"
                  value={email}
                  disabled
                  readOnly
                />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  Used to sign in to your PrintQ account.
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <Button type="submit">Save changes</Button>
            </div>
          </form>
        </Card>
      </div>

      {/* Avatar picker — preset avatars only (girls and boys separated) */}
      <Card
        className="p-5 sm:p-6"
        sticker="/stickers/magic-wand.png"
        stickerClassName="top-4 right-4 w-12 opacity-55"
      >
        <div>
          <h2 className="text-sm font-semibold text-foreground">Choose your avatar</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Pick the avatar you want on your profile.
          </p>
        </div>

        <div className="mt-5 grid gap-6 lg:grid-cols-2">
          <div>
            <h3 className="font-serif text-base font-bold tracking-tight text-foreground">Girls</h3>
            <div className="mt-3 flex flex-wrap gap-4">
              {GIRL_AVATARS.map((src, index) => (
                <AvatarOption
                  key={src}
                  src={src}
                  label={`Girl avatar ${index + 1}`}
                  selected={avatar === src}
                  onClick={() => handleAvatarSelect(src)}
                />
              ))}
            </div>
          </div>
          <div>
            <h3 className="font-serif text-base font-bold tracking-tight text-foreground">Boys</h3>
            <div className="mt-3 flex flex-wrap gap-4">
              {BOY_AVATARS.map((src, index) => (
                <AvatarOption
                  key={src}
                  src={src}
                  label={`Boy avatar ${index + 1}`}
                  selected={avatar === src}
                  onClick={() => handleAvatarSelect(src)}
                />
              ))}
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
