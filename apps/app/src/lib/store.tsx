"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import {
  api,
  ApiError,
  getErrorMessage,
  readToken,
  writeToken,
  type ApiAgentStatus,
  type ApiOrder,
  type ApiPreferences,
  type ApiUser,
  type ApiVendorProfile,
} from "./api";
import {
  DEFAULT_PREFERENCES,
  extractOrderStudents,
  mapApiDocument,
  mapApiOrder,
  mapApiUserToStudent,
  mapApiUserToVendor,
  mapPreferences,
  mapVendorProfile,
  mergeStudents,
  normalizeRole,
} from "./mappers";
import { estimateDeliveryMinutes, saveOrderMeta, withStoredDeliveryMeta } from "./delivery";
import type { PriceBreakdown } from "./pricing";
import type {
  AppNotification,
  AppState,
  CreateOrderInput,
  DocumentMeta,
  Order,
  OrderStatus,
  PrintOptions,
  Role,
  Session,
  Student,
  UserPreferences,
  Vendor,
} from "./types";

interface RegisterStudentInput {
  name: string;
  email: string;
  password: string;
  studentId: string;
  phone?: string;
}

type RegisterStudentResult = { ok: true; student: Student } | { ok: false; error: string };

interface RegisterVendorInput {
  name: string;
  shopName: string;
  email: string;
  password: string;
  phone?: string;
  printerName?: string;
}

type RegisterVendorResult = { ok: true; vendor: Vendor } | { ok: false; error: string };

type LoginResult = { ok: true } | { ok: false; error: string };

type StudentProfilePatch = Partial<
  Pick<Student, "name" | "studentId" | "phone" | "department" | "avatar">
>;
type VendorProfilePatch = Partial<
  Pick<Vendor, "name" | "shopName" | "phone" | "printerName" | "avatar">
>;

interface StoreValue {
  state: AppState;
  hydrated: boolean;
  session: Session | null;
  activeStudent: Student;
  vendor: Vendor;
  preferencesFor: (userId: string) => UserPreferences;
  agentStatus: ApiAgentStatus | null;
  notifications: AppNotification[];
  markNotificationsRead: () => void;
  login: (role: Role, email: string, password: string) => Promise<LoginResult>;
  logout: () => Promise<void>;
  registerStudent: (input: RegisterStudentInput) => Promise<RegisterStudentResult>;
  registerVendor: (input: RegisterVendorInput) => Promise<RegisterVendorResult>;
  updateStudentProfile: (patch: StudentProfilePatch) => Promise<void>;
  updateVendorProfile: (patch: VendorProfilePatch) => Promise<void>;
  updatePreferencesFor: (userId: string, patch: Partial<UserPreferences>) => Promise<void>;
  uploadDocument: (file: File) => Promise<DocumentMeta>;
  createOrder: (input: CreateOrderInput) => Promise<Order>;
  quotePrice: (options: Pick<PrintOptions, "color" | "sides" | "copies" | "pages">) => Promise<PriceBreakdown>;
}

const EMPTY_STUDENT: Student = {
  id: "",
  name: "",
  email: "",
  studentId: "",
  initials: "",
};

const EMPTY_VENDOR: Vendor = {
  id: "",
  name: "",
  email: "",
  shopName: "PrintQ Print Shop",
  initials: "PQ",
};

interface OrderSnapshot {
  status: OrderStatus;
  code: string;
  fileName: string;
  rejectReason?: string;
}

function createEmptyState(): AppState {
  return {
    students: [],
    vendors: [],
    orders: [],
    activeStudentId: "",
    activeVendorId: "",
    session: null,
    preferences: {},
    nextOrderNumber: 0,
  };
}

function createSnapshot(orders: Order[]): Map<string, OrderSnapshot> {
  const snapshot = new Map<string, OrderSnapshot>();
  for (const order of orders) {
    snapshot.set(order.id, {
      status: order.status,
      code: order.code,
      fileName: order.document.fileName,
      rejectReason: order.rejectReason,
    });
  }
  return snapshot;
}

function newNotificationId(): string {
  if (typeof crypto !== "undefined" && "randomUUID" in crypto) {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

function studentNamesByOrder(rawOrders: ApiOrder[]): Map<string, string> {
  const names = new Map<string, string>();
  for (const raw of rawOrders) {
    if (raw.student?.name) names.set(raw.id, raw.student.name);
  }
  return names;
}

function detectNotifications(
  role: Role,
  previous: Map<string, OrderSnapshot>,
  orders: Order[],
  rawOrders: ApiOrder[],
): AppNotification[] {
  const items: AppNotification[] = [];
  const names = studentNamesByOrder(rawOrders);
  const createdAt = new Date().toISOString();

  const make = (
    title: string,
    message: string,
    tone: AppNotification["tone"],
  ): AppNotification => ({
    id: newNotificationId(),
    title,
    message,
    createdAt,
    tone,
    read: false,
  });

  for (const order of orders) {
    const before = previous.get(order.id);

    if (role === "student") {
      if (!before || before.status === order.status) continue;
      if (order.status === "printing") {
        items.push(
          make("Printing started", `Order ${order.code} is now printing.`, "info"),
        );
      } else if (order.status === "completed") {
        items.push(
          make(
            "Print job completed",
            `Order ${order.code} (${order.document.fileName}) was printed successfully and is ready for pickup.`,
            "success",
          ),
        );
      } else if (order.status === "rejected") {
        items.push(
          make(
            "Print job failed",
            order.rejectReason
              ? `Order ${order.code}: ${order.rejectReason}`
              : `Order ${order.code} could not be printed. Your payment is recorded and the shop has been notified.`,
            "error",
          ),
        );
      }
      continue;
    }

    if (!before) {
      const studentName = names.get(order.id);
      items.push(
        make(
          "New paid order",
          `Order ${order.code} · ${order.document.fileName}${studentName ? ` from ${studentName}` : ""} was paid and sent to the Print Agent.`,
          "info",
        ),
      );
    } else if (before.status !== order.status && order.status === "rejected") {
      items.push(
        make(
          "Print job failed",
          `Order ${order.code}: ${order.rejectReason ?? "The Print Agent reported an error."}`,
          "error",
        ),
      );
    }
  }

  return items;
}

const StoreContext = createContext<StoreValue | null>(null);

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, setState] = useState<AppState>(createEmptyState);
  const [hydrated, setHydrated] = useState(false);
  const [agentStatus, setAgentStatus] = useState<ApiAgentStatus | null>(null);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const orderSnapshotRef = useRef<Map<string, OrderSnapshot>>(new Map());
  const pollingRef = useRef(false);

  const applySession = async (
    user: ApiUser,
  ): Promise<{ student: Student | null; vendor: Vendor | null }> => {
    const role = normalizeRole(user.role);

    const ordersPromise: Promise<ApiOrder[]> = api.listOrders().catch(() => []);
    const preferencesPromise: Promise<ApiPreferences | null> = api
      .getPreferences()
      .catch(() => null);
    const vendorPromise: Promise<ApiVendorProfile | null> =
      role === "student" ? api.getVendorProfile().catch(() => null) : Promise.resolve(null);

    const [ordersRaw, preferencesRaw, vendorProfile] = await Promise.all([
      ordersPromise,
      preferencesPromise,
      vendorPromise,
    ]);

    const orders = ordersRaw.map(mapApiOrder).map(withStoredDeliveryMeta);
    const orderStudents = extractOrderStudents(ordersRaw);

    orderSnapshotRef.current = createSnapshot(orders);
    setNotifications([]);

    if (role === "student") {
      const student = mapApiUserToStudent(user);
      const publicVendor = vendorProfile ? mapVendorProfile(vendorProfile) : EMPTY_VENDOR;
      const students = mergeStudents([student], orderStudents);

      setState({
        students,
        vendors: publicVendor.id ? [publicVendor] : [],
        orders,
        activeStudentId: student.id,
        activeVendorId: publicVendor.id,
        session: { role: "student", userId: student.id },
        preferences: preferencesRaw
          ? { [student.id]: mapPreferences(preferencesRaw) }
          : {},
        nextOrderNumber: 0,
      });
      setAgentStatus(null);
      return { student, vendor: publicVendor };
    }

    const vendor = mapApiUserToVendor(user);
    const students = orderStudents;

    setState({
      students,
      vendors: [vendor],
      orders,
      activeStudentId: "",
      activeVendorId: vendor.id,
      session: { role: "vendor", userId: vendor.id },
      preferences: preferencesRaw ? { [vendor.id]: mapPreferences(preferencesRaw) } : {},
      nextOrderNumber: 0,
    });

    void api
      .getAgentStatus()
      .then(setAgentStatus)
      .catch(() => setAgentStatus(null));

    return { student: null, vendor };
  };

  // Restore the saved session once on mount.
  useEffect(() => {
    let cancelled = false;

    const bootstrap = async () => {
      const token = readToken();
      if (!token) {
        if (!cancelled) setHydrated(true);
        return;
      }

      try {
        const user = await api.getMe();
        if (cancelled) return;
        await applySession(user);
      } catch (error) {
        if (error instanceof ApiError && (error.status === 401 || error.status === 403)) {
          writeToken(null);
        }
        if (!cancelled) {
          setState(createEmptyState());
          setAgentStatus(null);
          setNotifications([]);
          orderSnapshotRef.current = new Map();
        }
      } finally {
        if (!cancelled) setHydrated(true);
      }
    };

    void bootstrap();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Keep orders (and the agent status for vendors) fresh while signed in.
  useEffect(() => {
    const role = state.session?.role;
    const userId = state.session?.userId;
    if (!role || !userId) return;

    let cancelled = false;

    const poll = async () => {
      if (pollingRef.current) return;
      if (typeof document !== "undefined" && document.visibilityState !== "visible") return;
      pollingRef.current = true;

      try {
        try {
          const raw = await api.listOrders();
          if (cancelled) return;
          const orders = raw.map(mapApiOrder).map(withStoredDeliveryMeta);
          const orderStudents = extractOrderStudents(raw);

          const newNotifications = detectNotifications(
            role,
            orderSnapshotRef.current,
            orders,
            raw,
          );
          orderSnapshotRef.current = createSnapshot(orders);
          if (newNotifications.length > 0) {
            setNotifications((previous) => [...newNotifications, ...previous].slice(0, 60));
          }

          setState((previous) => {
            if (
              !previous.session ||
              previous.session.role !== role ||
              previous.session.userId !== userId
            ) {
              return previous;
            }
            if (role === "student") {
              const currentStudent = previous.students.find((s) => s.id === userId);
              return {
                ...previous,
                orders,
                students: currentStudent
                  ? mergeStudents([currentStudent], orderStudents)
                  : orderStudents,
              };
            }
            return {
              ...previous,
              orders,
              students: mergeStudents(previous.students, orderStudents),
              activeStudentId: previous.activeStudentId || orderStudents[0]?.id || "",
            };
          });
        } catch (error) {
          if (error instanceof ApiError && error.status === 401) {
            writeToken(null);
            setState(createEmptyState());
            setAgentStatus(null);
            setNotifications([]);
            orderSnapshotRef.current = new Map();
            return;
          }
          // Background refresh failed – keep the last known data.
        }

        if (role === "student") {
          try {
            const profile = await api.getVendorProfile();
            if (!cancelled && profile) {
              const publicVendor = mapVendorProfile(profile);
              setState((previous) =>
                previous.session?.role === "student"
                  ? { ...previous, vendors: [publicVendor], activeVendorId: publicVendor.id }
                  : previous,
              );
            }
          } catch {
            // No vendor registered yet – keep the placeholder shop name.
          }
        }

        if (role === "vendor") {
          try {
            const status = await api.getAgentStatus();
            if (!cancelled) setAgentStatus(status);
          } catch {
            if (!cancelled) setAgentStatus(null);
          }
        }
      } finally {
        pollingRef.current = false;
      }
    };

    const timer = window.setInterval(() => {
      void poll();
    }, 5000);

    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [state.session?.role, state.session?.userId]);

  const session = state.session;

  const activeStudent =
    session?.role === "student"
      ? state.students.find((student) => student.id === state.activeStudentId) ??
        state.students[0] ??
        EMPTY_STUDENT
      : EMPTY_STUDENT;

  const vendor =
    session?.role === "vendor"
      ? state.vendors.find((account) => account.id === state.activeVendorId) ??
        state.vendors[0] ??
        EMPTY_VENDOR
      : state.vendors[0] ?? EMPTY_VENDOR;

  const preferencesFor = (userId: string): UserPreferences =>
    state.preferences[userId] ?? DEFAULT_PREFERENCES;

  const markNotificationsRead = (): void => {
    setNotifications((previous) =>
      previous.some((item) => !item.read)
        ? previous.map((item) => (item.read ? item : { ...item, read: true }))
        : previous,
    );
  };

  const login = async (role: Role, email: string, password: string): Promise<LoginResult> => {
    try {
      const data = await api.login({ email: email.trim().toLowerCase(), password, role });
      if (!data?.token || !data?.user) {
        return { ok: false, error: "Unexpected response from the server." };
      }
      const actualRole = normalizeRole(data.user.role);
      if (actualRole !== role) {
        return {
          ok: false,
          error: `This account is registered as a ${actualRole}, not a ${role}.`,
        };
      }
      writeToken(data.token);
      await applySession(data.user);
      return { ok: true };
    } catch (error) {
      return { ok: false, error: getErrorMessage(error, "Could not log in.") };
    }
  };

  const logout = async (): Promise<void> => {
    const token = readToken();
    writeToken(null);
    setState(createEmptyState());
    setAgentStatus(null);
    setNotifications([]);
    orderSnapshotRef.current = new Map();
    if (token) {
      try {
        await api.logout(token);
      } catch {
        // Token is already forgotten locally; revocation is best-effort.
      }
    }
  };

  const registerStudent = async (input: RegisterStudentInput): Promise<RegisterStudentResult> => {
    try {
      const data = await api.register({
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
        role: "student",
        studentId: input.studentId.trim() || undefined,
        phone: input.phone?.trim() || undefined,
      });
      if (!data?.token || !data?.user) {
        return { ok: false, error: "Unexpected response from the server." };
      }
      writeToken(data.token);
      const result = await applySession(data.user);
      if (!result.student) return { ok: false, error: "Could not create the student account." };
      return { ok: true, student: result.student };
    } catch (error) {
      return { ok: false, error: getErrorMessage(error, "Could not create the account.") };
    }
  };

  const registerVendor = async (input: RegisterVendorInput): Promise<RegisterVendorResult> => {
    try {
      const data = await api.register({
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        password: input.password,
        role: "vendor",
        shopName: input.shopName.trim(),
        phone: input.phone?.trim() || undefined,
        printerName: input.printerName?.trim() || undefined,
      });
      if (!data?.token || !data?.user) {
        return { ok: false, error: "Unexpected response from the server." };
      }
      writeToken(data.token);
      const result = await applySession(data.user);
      if (!result.vendor) return { ok: false, error: "Could not create the vendor account." };
      return { ok: true, vendor: result.vendor };
    } catch (error) {
      return { ok: false, error: getErrorMessage(error, "Could not register the print shop.") };
    }
  };

  const updateStudentProfile = async (patch: StudentProfilePatch): Promise<void> => {
    const body: Parameters<typeof api.updateMe>[0] = {};
    if (patch.name !== undefined) body.name = patch.name.trim().replace(/\s+/g, " ");
    if (patch.studentId !== undefined) body.studentId = patch.studentId.trim();
    if (patch.department !== undefined) body.department = patch.department.trim();
    if (patch.phone !== undefined) body.phone = patch.phone.trim();
    if (patch.avatar !== undefined) body.avatar = patch.avatar;

    const updated = await api.updateMe(body);
    const student = mapApiUserToStudent(updated);

    setState((previous) => ({
      ...previous,
      activeStudentId: student.id,
      students: previous.students.some((item) => item.id === student.id)
        ? previous.students.map((item) => (item.id === student.id ? student : item))
        : [...previous.students, student],
    }));
  };

  const updateVendorProfile = async (patch: VendorProfilePatch): Promise<void> => {
    const body: Parameters<typeof api.updateMe>[0] = {};
    if (patch.name !== undefined) body.name = patch.name.trim().replace(/\s+/g, " ");
    if (patch.shopName !== undefined) body.shopName = patch.shopName.trim();
    if (patch.phone !== undefined) body.phone = patch.phone.trim();
    if (patch.printerName !== undefined) body.printerName = patch.printerName.trim();
    if (patch.avatar !== undefined) body.avatar = patch.avatar;

    const updated = await api.updateMe(body);
    const account = mapApiUserToVendor(updated);

    setState((previous) => ({
      ...previous,
      activeVendorId: account.id,
      vendors: previous.vendors.some((item) => item.id === account.id)
        ? previous.vendors.map((item) => (item.id === account.id ? account : item))
        : [account],
    }));
  };

  const updatePreferencesFor = async (
    userId: string,
    patch: Partial<UserPreferences>,
  ): Promise<void> => {
    setState((previous) => {
      const current = previous.preferences[userId] ?? DEFAULT_PREFERENCES;
      return {
        ...previous,
        preferences: {
          ...previous.preferences,
          [userId]: { ...current, ...patch },
        },
      };
    });

    try {
      const saved = await api.updatePreferences(patch);
      setState((previous) => ({
        ...previous,
        preferences: {
          ...previous.preferences,
          [userId]: mapPreferences(saved),
        },
      }));
    } catch (error) {
      console.warn(`Could not save preferences: ${getErrorMessage(error)}`);
      try {
        const latest = await api.getPreferences();
        setState((previous) => ({
          ...previous,
          preferences: {
            ...previous.preferences,
            [userId]: mapPreferences(latest),
          },
        }));
      } catch {
        // Keep the optimistic value if the server can't be reached.
      }
    }
  };

  const uploadDocument = async (file: File): Promise<DocumentMeta> => {
    // Never send a client-supplied page count: the server derives it from the PDF.
    const raw = await api.uploadDocument(file);
    return mapApiDocument(raw);
  };

  const createOrder = async (input: CreateOrderInput): Promise<Order> => {
    const raw = await api.createOrder({
      documentId: input.document.id,
      color: input.options.color,
      sides: input.options.sides,
      copies: input.options.copies,
      paymentMethod: input.paymentMethod,
      deliveryLocation: input.deliveryLocation,
    });
    let order = withStoredDeliveryMeta(mapApiOrder(raw));
    const orderStudents = extractOrderStudents([raw]);

    if (input.deliveryLocation) {
      if (!order.deliveryLocation) {
        order = { ...order, deliveryLocation: input.deliveryLocation };
      }
      if (typeof order.estimatedMinutes !== "number") {
        const queueAhead = state.orders.filter(
          (existing) => existing.status === "approved" || existing.status === "printing",
        ).length;
        const estimate = estimateDeliveryMinutes(
          order.deliveryLocation,
          order.options.pages,
          order.options.copies,
          queueAhead,
        );
        if (estimate) {
          order = { ...order, estimatedMinutes: estimate.totalMinutes };
        }
      }
      if (order.estimatedMinutes !== undefined) {
        saveOrderMeta(order.id, {
          deliveryLocation: order.deliveryLocation ?? input.deliveryLocation,
          estimatedMinutes: order.estimatedMinutes,
        });
      }
    }

    orderSnapshotRef.current.set(order.id, {
      status: order.status,
      code: order.code,
      fileName: order.document.fileName,
      rejectReason: order.rejectReason,
    });

    setState((previous) => ({
      ...previous,
      orders: [order, ...previous.orders.filter((existing) => existing.id !== order.id)],
      students: mergeStudents(previous.students, orderStudents),
    }));

    return order;
  };

  const quotePrice = async (
    options: Pick<PrintOptions, "color" | "sides" | "copies" | "pages">,
  ): Promise<PriceBreakdown> => {
    const quote = await api.quote({
      pages: options.pages,
      color: options.color,
      sides: options.sides,
      copies: options.copies,
    });
    return {
      ratePerPage: quote.ratePerPage,
      pages: quote.pages,
      copies: quote.copies,
      total: quote.total,
      modeLabel: options.color ? "Colour" : "Black & White",
      sidesLabel: options.sides === "double" ? "Double-sided" : "Single-sided",
    };
  };

  const value: StoreValue = {
    state,
    hydrated,
    session,
    activeStudent,
    vendor,
    preferencesFor,
    agentStatus,
    notifications,
    markNotificationsRead,
    login,
    logout,
    registerStudent,
    registerVendor,
    updateStudentProfile,
    updateVendorProfile,
    updatePreferencesFor,
    uploadDocument,
    createOrder,
    quotePrice,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error("useStore must be used within a StoreProvider");
  return ctx;
}
