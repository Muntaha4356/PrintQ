import { useState, type FormEvent } from "react";
import { useLocation } from "react-router-dom";
import { CheckIcon } from "../components/icons";
import { formatPKR } from "../lib/format";
import { useStore } from "../lib/store";

const LABEL = "block text-xs font-semibold uppercase tracking-wide text-slate-500";
const INPUT =
  "mt-2 w-full rounded-xl border border-slate-200 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50 disabled:text-slate-400";

function StatCard({ label, value, tone }: { label: string; value: string; tone: string }) {
  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium text-slate-400">{label}</p>
      <p className={`mt-1 text-2xl font-semibold tracking-tight ${tone}`}>{value}</p>
    </div>
  );
}

export default function Profile() {
  const { state, activeStudent, vendor, updateStudentProfile, updateVendorProfile } = useStore();
  const location = useLocation();
  const isStudent = !location.pathname.startsWith("/vendor");

  const [name, setName] = useState(isStudent ? activeStudent.name : vendor.name);
  const [studentId, setStudentId] = useState(isStudent ? activeStudent.studentId : "");
  const [department, setDepartment] = useState(isStudent ? activeStudent.department ?? "" : "");
  const [shopName, setShopName] = useState(isStudent ? "" : vendor.shopName);
  const [printerName, setPrinterName] = useState(isStudent ? "" : vendor.printerName ?? "");
  const [phone, setPhone] = useState(
    isStudent ? activeStudent.phone ?? "" : vendor.phone ?? "",
  );
  const [saved, setSaved] = useState(false);

  const email = isStudent ? activeStudent.email : vendor.email;
  const initials = isStudent ? activeStudent.initials : vendor.initials;
  const displayName = isStudent ? activeStudent.name : vendor.shopName;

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
        <p className={`text-sm font-medium ${isStudent ? "text-indigo-600" : "text-emerald-600"}`}>
          {isStudent ? "Student portal" : "Vendor console"}
        </p>
        <h1 className="mt-1 text-2xl font-semibold tracking-tight sm:text-3xl">Profile</h1>
        <p className="mt-1 text-sm text-slate-500">
          {isStudent
            ? "Your student details used for print orders and pickup."
            : "Shop details and printer configuration shown to students."}
        </p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <div className="h-fit space-y-5">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 text-center">
            <span className="mx-auto grid h-20 w-20 place-items-center rounded-full bg-indigo-500 text-2xl font-semibold text-white">
              {initials}
            </span>
            <p className="mt-4 text-base font-semibold text-slate-900">{displayName}</p>
            <p className="mt-0.5 text-sm text-slate-500">{email}</p>
            <span
              className={`mt-3 inline-flex rounded-full px-2.5 py-1 text-[11px] font-semibold uppercase tracking-wide ring-1 ring-inset ${
                isStudent
                  ? "bg-indigo-50 text-indigo-600 ring-indigo-200"
                  : "bg-emerald-50 text-emerald-600 ring-emerald-200"
              }`}
            >
              {isStudent ? "Student account" : "Vendor account"}
            </span>
          </div>

          <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-1">
            <StatCard label={isStudent ? "Orders placed" : "Orders handled"} value={String(orders.length)} tone="text-slate-900" />
            <StatCard label="Completed" value={String(completed)} tone="text-emerald-600" />
            <StatCard
              label={isStudent ? "Total spent" : "Order value"}
              value={formatPKR(totalValue)}
              tone="text-slate-900"
            />
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-sm font-semibold text-slate-900">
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
              <input
                id="profile-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  touch();
                }}
                className={INPUT}
              />
            </div>

            {isStudent ? (
              <>
                <div>
                  <label className={LABEL} htmlFor="profile-student-id">
                    Student ID
                  </label>
                  <input
                    id="profile-student-id"
                    type="text"
                    value={studentId}
                    onChange={(e) => {
                      setStudentId(e.target.value);
                      touch();
                    }}
                    className={INPUT}
                  />
                </div>
                <div>
                  <label className={LABEL} htmlFor="profile-department">
                    Department
                  </label>
                  <input
                    id="profile-department"
                    type="text"
                    value={department}
                    onChange={(e) => {
                      setDepartment(e.target.value);
                      touch();
                    }}
                    placeholder="e.g. BS Computer Science"
                    className={INPUT}
                  />
                </div>
              </>
            ) : (
              <>
                <div>
                  <label className={LABEL} htmlFor="profile-shop">
                    Shop name
                  </label>
                  <input
                    id="profile-shop"
                    type="text"
                    value={shopName}
                    onChange={(e) => {
                      setShopName(e.target.value);
                      touch();
                    }}
                    className={INPUT}
                  />
                </div>
                <div>
                  <label className={LABEL} htmlFor="profile-printer">
                    Connected printer
                  </label>
                  <input
                    id="profile-printer"
                    type="text"
                    value={printerName}
                    onChange={(e) => {
                      setPrinterName(e.target.value);
                      touch();
                    }}
                    placeholder="e.g. Lab LaserJet 1020"
                    className={INPUT}
                  />
                </div>
              </>
            )}

            <div>
              <label className={LABEL} htmlFor="profile-phone">
                Phone
              </label>
              <input
                id="profile-phone"
                type="tel"
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  touch();
                }}
                placeholder="+92 300 1234567"
                className={INPUT}
              />
            </div>

            <div>
              <label className={LABEL} htmlFor="profile-email">
                Email address
              </label>
              <input
                id="profile-email"
                type="email"
                value={email}
                disabled
                readOnly
                className={INPUT}
              />
              <p className="mt-1.5 text-xs text-slate-400">
                Used to sign in – contact the demo admin to change it.
              </p>
            </div>
          </div>

          <div className="mt-6 flex justify-end">
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-slate-700"
            >
              Save changes
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
