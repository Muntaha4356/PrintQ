import type {
  ApiDocument,
  ApiOrder,
  ApiPreferences,
  ApiUser,
  ApiVendorProfile,
} from "./api";
import type {
  Actor,
  DocumentFormat,
  DocumentMeta,
  Order,
  OrderStatus,
  PaymentMethod,
  Student,
  UserPreferences,
  Vendor,
} from "./types";

export const DEFAULT_PREFERENCES: UserPreferences = {
  emailUpdates: true,
  statusAlerts: true,
  defaultColor: false,
  defaultSides: "single",
  defaultCopies: 1,
};

export function initialsFromName(name: string, fallback = "PQ"): string {
  return (
    name
      .trim()
      .split(/\s+/)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .slice(0, 2)
      .join("") || fallback
  );
}

export function normalizeRole(role?: string | null): "student" | "vendor" {
  return String(role ?? "").toLowerCase() === "vendor" ? "vendor" : "student";
}

/**
 * The deployed API returns UTC timestamps without a timezone suffix while the
 * local NestJS API includes `Z`. Normalize so JS parses both as UTC.
 */
export function normalizeDate(value?: string | null): string {
  if (!value) return new Date().toISOString();
  const trimmed = value.trim();
  if (/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?$/.test(trimmed)) {
    return `${trimmed}Z`;
  }
  return trimmed;
}

function normalizeFormat(format?: string | null): DocumentFormat {
  const value = String(format ?? "").toLowerCase();
  if (value === "docx" || value === "pptx") return value;
  return "pdf";
}

function normalizeSides(sides?: string | null): "single" | "double" {
  return String(sides ?? "").toLowerCase() === "double" ? "double" : "single";
}

function normalizeOrderStatus(status?: string | null): OrderStatus {
  const value = String(status ?? "").toLowerCase();
  if (
    value === "approved" ||
    value === "printing" ||
    value === "completed" ||
    value === "rejected"
  ) {
    return value;
  }
  return "paid";
}

function normalizeActor(actor?: string | null): Actor {
  const value = String(actor ?? "").toLowerCase();
  if (value === "student" || value === "vendor" || value === "agent" || value === "system") {
    return value;
  }
  return "system";
}

function normalizePaymentMethod(method?: string | null): PaymentMethod {
  const value = String(method ?? "").toLowerCase();
  if (value === "jazzcash" || value === "card") return value;
  return "easypaisa";
}

export function mapApiUserToStudent(user: ApiUser): Student {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    studentId: user.studentId?.trim() || "STUDENT",
    initials: initialsFromName(user.name, "ST"),
    avatar: user.avatar ?? undefined,
    phone: user.phone ?? undefined,
    department: user.department ?? undefined,
  };
}

export function mapApiUserToVendor(user: ApiUser): Vendor {
  const shopName = user.shopName?.trim() || user.name;
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    shopName,
    initials: initialsFromName(shopName, "VH"),
    avatar: user.avatar ?? undefined,
    phone: user.phone ?? undefined,
    printerName: user.printerName ?? undefined,
  };
}

export function mapVendorProfile(profile: ApiVendorProfile): Vendor {
  const shopName = profile.shopName?.trim() || profile.name;
  return {
    id: profile.id,
    name: profile.name,
    email: "",
    shopName,
    initials: initialsFromName(shopName, "VH"),
    phone: profile.phone ?? undefined,
  };
}

export function mapApiDocument(doc: ApiDocument | null | undefined, fallbackPages = 1): DocumentMeta {
  const document = doc ?? {
    id: "",
    fileName: "Document",
    format: "pdf",
    pages: fallbackPages,
  };
  const sizeKb =
    typeof document.sizeKb === "number"
      ? Math.max(1, Math.round(document.sizeKb))
      : Math.max(1, Math.round((document.sizeBytes ?? 0) / 1024));

  return {
    id: document.id,
    fileName: document.fileName,
    format: normalizeFormat(document.format),
    sizeKb,
    pages: document.pages ?? fallbackPages,
    isSample: false,
    uploadedAt: normalizeDate(document.uploadedAt ?? document.createdAt),
  };
}

export function mapApiOrder(order: ApiOrder): Order {
  const pages = order.options?.pages ?? order.pages ?? order.document?.pages ?? 1;
  const copies = order.options?.copies ?? order.copies ?? 1;
  const color = order.options?.color ?? Boolean(order.color);
  const sides = normalizeSides(order.options?.sides ?? order.sides);
  const createdAt = normalizeDate(order.createdAt);
  const payment = order.payment
    ? {
        method: normalizePaymentMethod(order.payment.method),
        reference: order.payment.reference ?? "",
        paidAt: normalizeDate(order.payment.paidAt ?? order.createdAt),
        amount: Number(order.payment.amount ?? order.total ?? 0),
      }
    : {
        method: "easypaisa" as PaymentMethod,
        reference: "",
        paidAt: createdAt,
        amount: Number(order.total ?? 0),
      };

  return {
    id: order.id,
    code: order.code,
    studentId: order.student?.id ?? order.studentId ?? "",
    document: mapApiDocument(order.document, pages),
    options: { color, sides, copies, pages },
    total: Number(order.total ?? 0),
    status: normalizeOrderStatus(order.status),
    createdAt,
    updatedAt: normalizeDate(order.updatedAt ?? order.createdAt),
    payment,
    history: (order.history ?? []).map((event) => ({
      status: normalizeOrderStatus(event.status),
      at: normalizeDate(event.at ?? event.createdAt),
      note: event.note ?? "",
      by: normalizeActor(event.actor ?? event.by),
    })),
    rejectReason: order.rejectReason ?? undefined,
    deliveryLocation: order.deliveryLocation ?? undefined,
    estimatedMinutes:
      typeof order.estimatedMinutes === "number" ? order.estimatedMinutes : undefined,
  };
}

export function extractOrderStudents(orders: ApiOrder[]): Student[] {
  const students = new Map<string, Student>();
  for (const order of orders) {
    const student = order.student;
    if (!student?.id || !student.name) continue;
    students.set(student.id, {
      id: student.id,
      name: student.name,
      email: student.email ?? "",
      studentId: student.studentId?.trim() || "STUDENT",
      initials: initialsFromName(student.name, "ST"),
      department: student.department ?? undefined,
    });
  }
  return [...students.values()];
}

export function mergeStudents(base: Student[], extra: Student[]): Student[] {
  const map = new Map<string, Student>();
  for (const student of [...base, ...extra]) {
    // Keep the first (richer) record for existing students: order payloads only
    // carry name/email/studentId and would otherwise wipe fields like avatar
    // or phone from the signed-in student's profile.
    if (student.id && !map.has(student.id)) map.set(student.id, student);
  }
  return [...map.values()];
}

export function mapPreferences(data: ApiPreferences | null | undefined): UserPreferences {
  if (!data) return { ...DEFAULT_PREFERENCES };
  return {
    emailUpdates: data.emailUpdates ?? DEFAULT_PREFERENCES.emailUpdates,
    statusAlerts: data.statusAlerts ?? DEFAULT_PREFERENCES.statusAlerts,
    defaultColor: data.defaultColor ?? DEFAULT_PREFERENCES.defaultColor,
    defaultSides: normalizeSides(data.defaultSides),
    defaultCopies:
      Number.isInteger(data.defaultCopies) && data.defaultCopies! >= 1
        ? data.defaultCopies!
        : DEFAULT_PREFERENCES.defaultCopies,
  };
}
