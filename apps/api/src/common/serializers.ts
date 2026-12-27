import type {
  Document,
  DocumentFormat,
  Order,
  OrderEvent,
  Payment,
  User,
} from "@prisma/client";

export function toPublicUser(user: User) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role.toLowerCase(),
    studentId: user.studentId,
    phone: user.phone,
    department: user.department,
    shopName: user.shopName,
    printerName: user.printerName,
    avatar: user.avatar,
    createdAt: user.createdAt,
  };
}

export function serializeDocument(document: Document) {
  return {
    id: document.id,
    fileName: document.fileName,
    format: document.format.toLowerCase(),
    sizeBytes: document.sizeBytes,
    sizeKb: Math.max(1, Math.round(document.sizeBytes / 1024)),
    pages: document.pages,
    uploadedById: document.uploadedById,
    uploadedAt: document.createdAt,
    createdAt: document.createdAt,
  };
}

type OrderWithRelations = Order & {
  document?: Document | null;
  student?: Pick<User, "id" | "name" | "email" | "studentId"> | null;
  payment?: Payment | null;
  events?: OrderEvent[];
};

export function serializeOrder(order: OrderWithRelations) {
  return {
    id: order.id,
    code: order.code,
    studentId: order.studentId,
    status: order.status.toLowerCase(),
    rejectReason: order.rejectReason ?? undefined,
    deliveryLocation: order.deliveryLocation ?? undefined,
    estimatedMinutes: order.estimatedMinutes ?? undefined,
    total: order.total,
    options: {
      color: order.color,
      sides: order.sides,
      copies: order.copies,
      pages: order.pages,
    },
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    document: order.document ? serializeDocument(order.document) : undefined,
    student: order.student
      ? {
          id: order.student.id,
          name: order.student.name,
          email: order.student.email,
          studentId: order.student.studentId,
        }
      : undefined,
    payment: order.payment
      ? {
          method: order.payment.method,
          reference: order.payment.reference,
          amount: order.payment.amount,
          paidAt: order.payment.paidAt,
        }
      : undefined,
    history: (order.events ?? []).map((event) => ({
      status: event.status.toLowerCase(),
      at: event.createdAt,
      note: event.note,
      by: event.actor.toLowerCase() as "student" | "vendor" | "agent" | "system",
    })),
  };
}

export const DOCUMENT_CONTENT_TYPES: Record<DocumentFormat, string> = {
  PDF: "application/pdf",
  DOCX: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  PPTX: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};
