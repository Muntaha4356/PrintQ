"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import { formatPKR, PAYMENT_LABELS } from "./format";
import { computePrice } from "./pricing";
import { randomAvatar } from "./avatars";
import { createSeedState } from "./seed";
import type {
  Actor,
  AppState,
  CreateOrderInput,
  Order,
  OrderStatus,
  Role,
  Session,
  Student,
  UserPreferences,
  Vendor,
} from "./types";

const STORAGE_KEY = "printq-app-v2";

export const DEFAULT_PREFERENCES: UserPreferences = {
  emailUpdates: true,
  statusAlerts: true,
  defaultColor: false,
  defaultSides: "single",
  defaultCopies: 1,
};

function isValidState(parsed: AppState): boolean {
  return (
    parsed &&
    Array.isArray(parsed.orders) &&
    Array.isArray(parsed.students) &&
    parsed.students.length > 0 &&
    Array.isArray(parsed.vendors) &&
    parsed.vendors.length > 0 &&
    Boolean(parsed.activeVendorId) &&
    typeof parsed.preferences === "object" &&
    parsed.preferences !== null &&
    "session" in parsed
  );
}

function initialsFromName(name: string, fallback: string): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .slice(0, 2)
      .join("") || fallback
  );
}

function withEvent(
  order: Order,
  status: OrderStatus,
  note: string,
  by: Actor,
  extra?: Partial<Order>,
): Order {
  const at = new Date().toISOString();
  return {
    ...order,
    ...extra,
    status,
    updatedAt: at,
    history: [...order.history, { status, at, note, by }],
  };
}

interface RegisterStudentInput {
  name: string;
  email: string;
  studentId: string;
  phone?: string;
}

type RegisterStudentResult = { ok: true; student: Student } | { ok: false; error: string };

interface RegisterVendorInput {
  name: string;
  shopName: string;
  email: string;
  phone?: string;
  printerName?: string;
}

type RegisterVendorResult = { ok: true; vendor: Vendor } | { ok: false; error: string };

type LoginResult = { ok: true } | { ok: false; error: string };

type StudentProfilePatch = Partial<Pick<Student, "name" | "studentId" | "phone" | "department" | "avatar">>;
type VendorProfilePatch = Partial<Pick<Vendor, "name" | "shopName" | "phone" | "printerName" | "avatar">>;

interface StoreValue {
  state: AppState;
  hydrated: boolean;
  session: Session | null;
  activeStudent: Student;
  vendor: Vendor;
  preferencesFor: (userId: string) => UserPreferences;
  previewUrls: Record<string, string>;
  login: (role: Role, email: string) => LoginResult;
  logout: () => void;
  registerStudent: (input: RegisterStudentInput) => RegisterStudentResult;
  registerVendor: (input: RegisterVendorInput) => RegisterVendorResult;
  updateStudentProfile: (patch: StudentProfilePatch) => void;
  updateVendorProfile: (patch: VendorProfilePatch) => void;
  updatePreferencesFor: (userId: string, patch: Partial<UserPreferences>) => void;
  createOrder: (input: CreateOrderInput) => Order;
  approveOrder: (orderId: string) => void;
  rejectOrder: (orderId: string, reason: string) => void;
  startPrinting: (orderId: string) => void;
  completeOrder: (orderId: string) => void;
  failPrinting: (orderId: string, reason: string) => void;
  registerPreview: (documentId: string, url: string) => void;
  resetDemo: () => void;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(createSeedState);
  const [hydrated, setHydrated] = useState(false);
  const [previewUrls, setPreviewUrls] = useState<Record<string, string>>({});

  // Load saved demo state after mount so server and client first render match.
  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as AppState;
        if (isValidState(parsed)) {
          setState(parsed);
        }
      }
    } catch {
      // Corrupt storage – keep fresh seed data.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage might be full or unavailable; the demo still works in-memory.
    }
  }, [state, hydrated]);

  const session = state.session;
  const activeStudent =
    state.students.find((s) => s.id === state.activeStudentId) ?? state.students[0];
  const vendor = state.vendors.find((v) => v.id === state.activeVendorId) ?? state.vendors[0];

  const preferencesFor = (userId: string): UserPreferences =>
    state.preferences[userId] ?? DEFAULT_PREFERENCES;

  const updatePreferencesFor = (userId: string, patch: Partial<UserPreferences>) => {
    setState((prev) => {
      const current = prev.preferences[userId] ?? DEFAULT_PREFERENCES;
      return {
        ...prev,
        preferences: { ...prev.preferences, [userId]: { ...current, ...patch } },
      };
    });
  };

  const login = (role: Role, email: string): LoginResult => {
    const normalized = email.trim().toLowerCase();

    if (role === "student") {
      const student = state.students.find((s) => s.email.toLowerCase() === normalized);
      if (!student) {
        return {
          ok: false,
          error:
            "No student account matches that email. Try one of the accounts below or sign up first.",
        };
      }
      setState((prev) => ({
        ...prev,
        session: { role: "student", userId: student.id },
        activeStudentId: student.id,
      }));
      return { ok: true };
    }

    const vendorAccount = state.vendors.find((v) => v.email.toLowerCase() === normalized);
    if (!vendorAccount) {
      return {
        ok: false,
        error: "No vendor account matches that email. Try the vendor account below or sign up first.",
      };
    }
    setState((prev) => ({
      ...prev,
      session: { role: "vendor", userId: vendorAccount.id },
      activeVendorId: vendorAccount.id,
    }));
    return { ok: true };
  };

  const logout = () => {
    setState((prev) => ({ ...prev, session: null }));
  };

  const registerStudent = (input: RegisterStudentInput): RegisterStudentResult => {
    const email = input.email.trim().toLowerCase();
    if (state.students.some((s) => s.email.toLowerCase() === email)) {
      return {
        ok: false,
        error: "An account with this email already exists. Try logging in instead.",
      };
    }

    const name = input.name.trim().replace(/\s+/g, " ");
    const student: Student = {
      id: `student-${crypto.randomUUID()}`,
      name,
      email,
      studentId: input.studentId.trim() || "STUDENT",
      phone: input.phone?.trim() || undefined,
      avatar: randomAvatar(),
      initials: initialsFromName(name, "ST"),
    };

    setState((prev) => ({
      ...prev,
      students: [...prev.students, student],
      activeStudentId: student.id,
      session: { role: "student", userId: student.id },
    }));
    return { ok: true, student };
  };

  const registerVendor = (input: RegisterVendorInput): RegisterVendorResult => {
    const email = input.email.trim().toLowerCase();
    if (state.vendors.some((v) => v.email.toLowerCase() === email)) {
      return {
        ok: false,
        error: "A vendor account with this email already exists. Try logging in instead.",
      };
    }

    const shopName = input.shopName.trim().replace(/\s+/g, " ");
    const name = input.name.trim().replace(/\s+/g, " ") || shopName;
    const vendorAccount: Vendor = {
      id: `vendor-${crypto.randomUUID()}`,
      name,
      shopName,
      email,
      phone: input.phone?.trim() || undefined,
      printerName: input.printerName?.trim() || "Default office printer",
      avatar: randomAvatar(),
      initials: initialsFromName(shopName, "VH"),
    };

    setState((prev) => ({
      ...prev,
      vendors: [...prev.vendors, vendorAccount],
      activeVendorId: vendorAccount.id,
      session: { role: "vendor", userId: vendorAccount.id },
    }));
    return { ok: true, vendor: vendorAccount };
  };

  const updateStudentProfile = (patch: StudentProfilePatch) => {
    const userId = state.activeStudentId;

    setState((prev) => ({
      ...prev,
      students: prev.students.map((student) => {
        if (student.id !== userId) return student;
        const nextName =
          patch.name !== undefined
            ? patch.name.trim().replace(/\s+/g, " ") || student.name
            : student.name;
        return {
          ...student,
          ...patch,
          name: nextName,
          studentId:
            patch.studentId !== undefined
              ? patch.studentId.trim() || student.studentId
              : student.studentId,
          phone:
            patch.phone !== undefined ? patch.phone.trim() || undefined : student.phone,
          department:
            patch.department !== undefined
              ? patch.department.trim() || undefined
              : student.department,
          initials:
            patch.name !== undefined
              ? initialsFromName(nextName, student.initials)
              : student.initials,
        };
      }),
    }));
  };

  const updateVendorProfile = (patch: VendorProfilePatch) => {
    const userId = state.activeVendorId;

    setState((prev) => ({
      ...prev,
      vendors: prev.vendors.map((vendorAccount) => {
        if (vendorAccount.id !== userId) return vendorAccount;
        const nextShopName =
          patch.shopName !== undefined
            ? patch.shopName.trim().replace(/\s+/g, " ") || vendorAccount.shopName
            : vendorAccount.shopName;
        const nextName =
          patch.name !== undefined
            ? patch.name.trim().replace(/\s+/g, " ") || vendorAccount.name
            : vendorAccount.name;
        return {
          ...vendorAccount,
          ...patch,
          shopName: nextShopName,
          name: nextName,
          phone:
            patch.phone !== undefined
              ? patch.phone.trim() || undefined
              : vendorAccount.phone,
          printerName:
            patch.printerName !== undefined
              ? patch.printerName.trim() || vendorAccount.printerName
              : vendorAccount.printerName,
          initials:
            patch.shopName !== undefined
              ? initialsFromName(nextShopName, vendorAccount.initials)
              : vendorAccount.initials,
        };
      }),
    }));
  };

  // Preferences are keyed by user id and used by the Settings and New Order pages.

  const createOrder = (input: CreateOrderInput): Order => {
    const now = new Date().toISOString();
    const total = computePrice(input.options);
    const methodLabel = PAYMENT_LABELS[input.paymentMethod];
    const order: Order = {
      id: crypto.randomUUID(),
      code: `PQ-${state.nextOrderNumber}`,
      studentId: input.studentId,
      document: input.document,
      options: input.options,
      total,
      status: "paid",
      createdAt: now,
      updatedAt: now,
      payment: {
        method: input.paymentMethod,
        reference: `TXN-${input.paymentMethod.slice(0, 2).toUpperCase()}-${Math.random()
          .toString(36)
          .slice(2, 8)
          .toUpperCase()}`,
        paidAt: now,
        amount: total,
      },
      history: [
        {
          status: "paid",
          at: now,
          by: "student",
          note: `${methodLabel} payment of ${formatPKR(total)} confirmed – awaiting vendor approval`,
        },
      ],
    };

    setState((prev) => ({
      ...prev,
      orders: [order, ...prev.orders],
      nextOrderNumber: prev.nextOrderNumber + 1,
    }));
    return order;
  };

  const approveOrder = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((order) =>
        order.id === orderId && order.status === "paid"
          ? withEvent(order, "approved", "Approved by vendor – queued for the Print Agent", "vendor")
          : order,
      ),
    }));
  };

  const rejectOrder = (orderId: string, reason: string) => {
    const trimmed = reason.trim() || "Rejected by vendor.";
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((order) =>
        order.id === orderId && order.status === "paid"
          ? withEvent(order, "rejected", trimmed, "vendor", { rejectReason: trimmed })
          : order,
      ),
    }));
  };

  const startPrinting = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((order) =>
        order.id === orderId && order.status === "approved"
          ? withEvent(
              order,
              "printing",
              "Print Agent started the job on Printer: Lab LaserJet 1020",
              "agent",
            )
          : order,
      ),
    }));
  };

  const completeOrder = (orderId: string) => {
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((order) =>
        order.id === orderId && order.status === "printing"
          ? withEvent(
              order,
              "completed",
              "Printed successfully – ready for pickup at PrintHub Campus",
              "agent",
            )
          : order,
      ),
    }));
  };

  const failPrinting = (orderId: string, reason: string) => {
    const trimmed = reason.trim() || "Unknown printer error.";
    const message = `Printing error: ${trimmed}`;
    setState((prev) => ({
      ...prev,
      orders: prev.orders.map((order) =>
        order.id === orderId && order.status === "printing"
          ? withEvent(order, "rejected", message, "agent", { rejectReason: message })
          : order,
      ),
    }));
  };

  const registerPreview = (documentId: string, url: string) => {
    setPreviewUrls((prev) => ({ ...prev, [documentId]: url }));
  };

  const resetDemo = () => {
    setState(createSeedState());
    setPreviewUrls({});
  };

  const value: StoreValue = {
    state,
    hydrated,
    session,
    activeStudent,
    vendor,
    preferencesFor,
    previewUrls,
    login,
    logout,
    registerStudent,
    registerVendor,
    updateStudentProfile,
    updateVendorProfile,
    updatePreferencesFor,
    createOrder,
    approveOrder,
    rejectOrder,
    startPrinting,
    completeOrder,
    failPrinting,
    registerPreview,
    resetDemo,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within a StoreProvider");
  return ctx;
}
