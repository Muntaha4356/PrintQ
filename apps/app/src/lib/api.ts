export const API_BASE = (
  process.env.NEXT_PUBLIC_API_URL ?? "https://printq-api-ovw8.onrender.com"
).replace(/\/+$/, "");

const AUTH_TOKEN_KEY = "printq-auth-token";

export function readToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(AUTH_TOKEN_KEY);
  } catch {
    return null;
  }
}

export function writeToken(token: string | null): void {
  if (typeof window === "undefined") return;
  try {
    if (token) window.localStorage.setItem(AUTH_TOKEN_KEY, token);
    else window.localStorage.removeItem(AUTH_TOKEN_KEY);
  } catch {
    // Storage unavailable – the session just won't persist across reloads.
  }
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export function getErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return fallback;
}

function validationMessages(list: unknown[]): string[] {
  return list
    .map((item) => {
      if (typeof item === "string") return item;
      if (item && typeof item === "object") {
        const msg = (item as Record<string, unknown>).msg;
        if (typeof msg === "string") return msg;
      }
      return "";
    })
    .filter(Boolean);
}

function extractErrorMessage(payload: unknown, status: number): string {
  if (payload && typeof payload === "object") {
    const record = payload as Record<string, unknown>;

    // FastAPI uses `detail` (string or validation array).
    if (typeof record.detail === "string" && record.detail.trim()) return record.detail;
    if (Array.isArray(record.detail)) {
      const messages = validationMessages(record.detail);
      if (messages.length) return messages.join("; ");
    }

    // NestJS uses `message` (string or string array).
    if (typeof record.message === "string" && record.message.trim()) return record.message;
    if (Array.isArray(record.message)) {
      const messages = validationMessages(record.message);
      if (messages.length) return messages.join("; ");
    }

    if (typeof record.error === "string" && record.error.trim()) return record.error;
  }

  if (status === 401) return "Your session has expired. Please log in again.";
  if (status === 403) return "You do not have permission to do that.";
  if (status === 404) return "The requested item was not found.";
  if (status === 409) return "That already exists.";
  return `Request failed (${status}).`;
}

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  role: string;
  studentId?: string | null;
  phone?: string | null;
  department?: string | null;
  shopName?: string | null;
  printerName?: string | null;
  avatar?: string | null;
  createdAt?: string | null;
}

export interface ApiDocument {
  id: string;
  fileName: string;
  format: string;
  pages: number;
  sizeKb?: number;
  sizeBytes?: number;
  createdAt?: string;
  uploadedAt?: string;
  uploadedById?: string;
}

export interface ApiOrderHistory {
  status: string;
  at?: string;
  createdAt?: string;
  note?: string;
  actor?: string;
  by?: string;
}

export interface ApiOrder {
  id: string;
  code: string;
  status: string;
  total: number;
  color?: boolean;
  sides?: string;
  copies?: number;
  pages?: number;
  options?: {
    color?: boolean;
    sides?: string;
    copies?: number;
    pages?: number;
  };
  rejectReason?: string | null;
  studentId?: string;
  student?: {
    id: string;
    name: string;
    email?: string;
    studentId?: string | null;
    department?: string | null;
  } | null;
  document?: ApiDocument | null;
  payment?: {
    method: string;
    reference?: string;
    amount?: number;
    paidAt?: string;
  } | null;
  history?: ApiOrderHistory[];
  createdAt: string;
  updatedAt?: string;
}

export interface ApiPreferences {
  emailUpdates?: boolean;
  statusAlerts?: boolean;
  defaultColor?: boolean;
  defaultSides?: string;
  defaultCopies?: number;
}

export interface ApiVendorProfile {
  id: string;
  name: string;
  shopName?: string | null;
  phone?: string | null;
}

export interface ApiAgentStatus {
  connected: boolean;
  printer: string | null;
  connectedAt: string | null;
  pendingJobs: number;
}

export interface ApiQuote {
  pages: number;
  color: boolean;
  sides: string;
  copies: number;
  ratePerPage: number;
  total: number;
  currency?: string;
}

interface RequestOptions {
  method?: string;
  body?: unknown;
  formData?: FormData;
  token?: string | null;
  auth?: boolean;
}

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { method = "GET", body, formData, token, auth = true } = options;
  const headers = new Headers();

  if (auth) {
    const authToken = token === undefined ? readToken() : token;
    if (authToken) headers.set("Authorization", `Bearer ${authToken}`);
  }

  let payload: BodyInit | undefined;
  if (formData) {
    payload = formData;
  } else if (body !== undefined) {
    headers.set("Content-Type", "application/json");
    payload = JSON.stringify(body);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      body: payload,
      cache: "no-store",
    });
  } catch {
    throw new ApiError(0, "Could not reach the PrintQ server. Check your connection and try again.");
  }

  const text = await response.text();
  let data: unknown;
  if (text) {
    try {
      data = JSON.parse(text);
    } catch {
      data = text;
    }
  }

  if (!response.ok) {
    throw new ApiError(response.status, extractErrorMessage(data, response.status));
  }

  return data as T;
}

function queryString(params: Record<string, string | number | undefined>): string {
  const search = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") search.set(key, String(value));
  }
  const qs = search.toString();
  return qs ? `?${qs}` : "";
}

export function documentPreviewUrl(documentId: string, token: string): string {
  return `${API_BASE}/api/documents/${encodeURIComponent(documentId)}/preview?token=${encodeURIComponent(token)}`;
}

export const api = {
  register: (body: {
    name: string;
    email: string;
    password: string;
    role: "student" | "vendor";
    studentId?: string;
    phone?: string;
    department?: string;
    shopName?: string;
    printerName?: string;
  }) =>
    request<{ token: string; user: ApiUser }>("/api/auth/register", {
      method: "POST",
      body,
      auth: false,
    }),

  login: (body: { email: string; password: string; role?: "student" | "vendor" }) =>
    request<{ token: string; user: ApiUser }>("/api/auth/login", {
      method: "POST",
      body,
      auth: false,
    }),

  logout: (token: string | null) =>
    request<{ revoked?: boolean }>("/api/auth/logout", { method: "POST", token }),

  getMe: () => request<ApiUser>("/api/users/me"),

  updateMe: (body: {
    name?: string;
    studentId?: string;
    department?: string;
    phone?: string;
    shopName?: string;
    printerName?: string;
    avatar?: string;
  }) => request<ApiUser>("/api/users/me", { method: "PATCH", body }),

  getPreferences: () => request<ApiPreferences>("/api/users/me/preferences"),

  updatePreferences: (body: Partial<ApiPreferences>) =>
    request<ApiPreferences>("/api/users/me/preferences", { method: "PATCH", body }),

  getVendorProfile: () => request<ApiVendorProfile>("/api/vendor/profile"),

  uploadDocument: (file: File, pages?: number) => {
    const formData = new FormData();
    formData.append("file", file);
    if (pages !== undefined) formData.append("pages", String(pages));
    return request<ApiDocument>("/api/documents", { method: "POST", formData });
  },

  getPreviewToken: (documentId: string) =>
    request<{ token: string; expiresIn?: number }>(
      `/api/documents/${encodeURIComponent(documentId)}/preview-token`,
    ),

  quote: (body: { pages: number; color: boolean; sides: "single" | "double"; copies: number }) =>
    request<ApiQuote>("/api/pricing/quote", { method: "POST", body, auth: false }),

  getRates: () =>
    request<{ currency: string; rates: Record<string, Record<string, number>> }>(
      "/api/pricing/rates",
      { auth: false },
    ),

  listOrders: (params?: {
    status?: string;
    q?: string;
    page?: number;
    pageSize?: number;
  }) =>
    request<ApiOrder[]>(
      `/api/orders${queryString({
        status: params?.status,
        q: params?.q,
        page: params?.page,
        pageSize: params?.pageSize,
      })}`,
    ),

  createOrder: (body: {
    documentId: string;
    color: boolean;
    sides: "single" | "double";
    copies: number;
    paymentMethod: string;
  }) => request<ApiOrder>("/api/orders", { method: "POST", body }),

  getOrder: (orderId: string) =>
    request<ApiOrder>(`/api/orders/${encodeURIComponent(orderId)}`),

  approveOrder: (orderId: string) =>
    request<ApiOrder>(`/api/orders/${encodeURIComponent(orderId)}/approve`, {
      method: "PATCH",
    }),

  rejectOrder: (orderId: string, reason?: string) =>
    request<ApiOrder>(`/api/orders/${encodeURIComponent(orderId)}/reject`, {
      method: "PATCH",
      body: { reason: reason?.trim() || undefined },
    }),

  updateOrderStatus: (
    orderId: string,
    status: "printing" | "completed" | "rejected",
    note?: string,
  ) =>
    request<ApiOrder>(`/api/orders/${encodeURIComponent(orderId)}/status`, {
      method: "PATCH",
      body: { status, note: note?.trim() || undefined },
    }),

  getAgentStatus: () => request<ApiAgentStatus>("/api/agent/status"),
};
