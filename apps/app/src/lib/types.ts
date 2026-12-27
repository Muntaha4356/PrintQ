export type OrderStatus = "paid" | "approved" | "printing" | "completed" | "rejected";

export type Sides = "single" | "double";

export type DocumentFormat = "pdf" | "docx" | "pptx";

export type PaymentMethod = "easypaisa" | "jazzcash" | "card";

export type Actor = "student" | "vendor" | "agent" | "system";

export type Role = "student" | "vendor";

export interface Student {
  id: string;
  name: string;
  email: string;
  studentId: string;
  initials: string;
  avatar?: string;
  phone?: string;
  department?: string;
}

export interface Vendor {
  id: string;
  name: string;
  email: string;
  shopName: string;
  initials: string;
  avatar?: string;
  phone?: string;
  printerName?: string;
}

export interface Session {
  role: Role;
  userId: string;
}

export interface UserPreferences {
  emailUpdates: boolean;
  statusAlerts: boolean;
  defaultColor: boolean;
  defaultSides: Sides;
  defaultCopies: number;
}

export interface PrintOptions {
  color: boolean;
  sides: Sides;
  copies: number;
  pages: number;
}

export interface DocumentMeta {
  id: string;
  fileName: string;
  format: DocumentFormat;
  sizeKb: number;
  pages: number;
  isSample?: boolean;
  uploadedAt: string;
}

export interface StatusEvent {
  status: OrderStatus;
  at: string;
  note: string;
  by: Actor;
}

export interface PaymentInfo {
  method: PaymentMethod;
  reference: string;
  paidAt: string;
  amount: number;
}

export interface Order {
  id: string;
  code: string;
  studentId: string;
  document: DocumentMeta;
  options: PrintOptions;
  total: number;
  status: OrderStatus;
  createdAt: string;
  updatedAt: string;
  payment: PaymentInfo;
  history: StatusEvent[];
  rejectReason?: string;
  deliveryLocation?: string;
  estimatedMinutes?: number;
}

export interface AppState {
  students: Student[];
  vendors: Vendor[];
  orders: Order[];
  activeStudentId: string;
  activeVendorId: string;
  session: Session | null;
  preferences: Record<string, UserPreferences>;
  nextOrderNumber: number;
}

export interface CreateOrderInput {
  studentId: string;
  document: DocumentMeta;
  options: PrintOptions;
  paymentMethod: PaymentMethod;
  deliveryLocation?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  tone: "info" | "success" | "error";
  read: boolean;
}
