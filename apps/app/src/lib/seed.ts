import { computePrice } from "./pricing";
import type {
  AppState,
  DocumentMeta,
  Order,
  OrderStatus,
  PaymentInfo,
  PrintOptions,
  StatusEvent,
  Student,
  Vendor,
} from "./types";

const iso = (hoursAgo: number) => new Date(Date.now() - hoursAgo * 3600_000).toISOString();

export const SAMPLE_DOCUMENTS: DocumentMeta[] = [
  {
    id: "doc-ds-notes",
    fileName: "Data Structures Notes.pdf",
    format: "pdf",
    sizeKb: 1840,
    pages: 12,
    isSample: true,
    uploadedAt: iso(24),
  },
  {
    id: "doc-os-assignment",
    fileName: "Operating Systems Assignment.docx",
    format: "docx",
    sizeKb: 312,
    pages: 6,
    isSample: true,
    uploadedAt: iso(24),
  },
  {
    id: "doc-ai-proposal",
    fileName: "AI Project Proposal.pptx",
    format: "pptx",
    sizeKb: 4250,
    pages: 10,
    isSample: true,
    uploadedAt: iso(24),
  },
  {
    id: "doc-final-paper",
    fileName: "Final Exam Past Paper.pdf",
    format: "pdf",
    sizeKb: 960,
    pages: 8,
    isSample: true,
    uploadedAt: iso(24),
  },
];

function sampleDoc(id: string): DocumentMeta {
  const found = SAMPLE_DOCUMENTS.find((d) => d.id === id);
  if (!found) throw new Error(`Unknown sample document: ${id}`);
  return { ...found };
}

interface SeedOrderArgs {
  id: string;
  code: string;
  studentId: string;
  docId: string;
  options: PrintOptions;
  payment: PaymentInfo;
  status: OrderStatus;
  createdHoursAgo: number;
  history: Array<{ status: OrderStatus; at: string; note: string; by: StatusEvent["by"] }>;
  rejectReason?: string;
}

function seedOrder(args: SeedOrderArgs): Order {
  const lastEvent = args.history[args.history.length - 1];
  const doc = sampleDoc(args.docId);
  doc.uploadedAt = iso(args.createdHoursAgo);
  return {
    id: args.id,
    code: args.code,
    studentId: args.studentId,
    document: doc,
    options: args.options,
    total: computePrice(args.options),
    status: args.status,
    createdAt: iso(args.createdHoursAgo),
    updatedAt: lastEvent.at,
    payment: args.payment,
    history: args.history,
    rejectReason: args.rejectReason,
  };
}

export function createSeedState(): AppState {
  const students: Student[] = [
    {
      id: "student-ali",
      name: "Ali Boy",
      email: "ali.boy@campus.edu.pk",
      studentId: "BSCS-21-045",
      initials: "AB",
      avatar: "/avatars/boy-1.png",
      phone: "+92 300 1234567",
      department: "BS Computer Science",
    },
    {
      id: "student-sana",
      name: "Sana Khan",
      email: "sana.khan@campus.edu.pk",
      studentId: "BSCS-21-112",
      initials: "SK",
      avatar: "/avatars/girl-1.png",
      phone: "+92 301 7654321",
      department: "BS Computer Science",
    },
  ];

  const vendor: Vendor = {
    id: "vendor-printhub",
    name: "PrintHub Campus",
    email: "vendor@printhub.pk",
    shopName: "PrintHub Campus",
    initials: "PH",
    avatar: "/avatars/boy-2.png",
    phone: "+92 42 1234 567",
    printerName: "Lab LaserJet 1020",
  };

  const orders: Order[] = [
    seedOrder({
      id: "order-1001",
      code: "PQ-1001",
      studentId: "student-ali",
      docId: "doc-ds-notes",
      options: { color: false, sides: "single", copies: 2, pages: 12 },
      status: "paid",
      createdHoursAgo: 0.35,
      payment: {
        method: "easypaisa",
        reference: "TXN-EP-8F3A21",
        paidAt: iso(0.35),
        amount: 120,
      },
      history: [
        {
          status: "paid",
          at: iso(0.35),
          by: "student",
          note: "EasyPaisa payment of Rs. 120 confirmed – awaiting vendor approval",
        },
      ],
    }),
    seedOrder({
      id: "order-1002",
      code: "PQ-1002",
      studentId: "student-sana",
      docId: "doc-ai-proposal",
      options: { color: true, sides: "double", copies: 1, pages: 10 },
      status: "approved",
      createdHoursAgo: 1.2,
      payment: {
        method: "jazzcash",
        reference: "TXN-JZ-4KQ19D",
        paidAt: iso(1.2),
        amount: 120,
      },
      history: [
        {
          status: "paid",
          at: iso(1.2),
          by: "student",
          note: "JazzCash payment of Rs. 120 confirmed – awaiting vendor approval",
        },
        {
          status: "approved",
          at: iso(0.45),
          by: "vendor",
          note: "Approved by vendor – queued for the Print Agent",
        },
      ],
    }),
    seedOrder({
      id: "order-1003",
      code: "PQ-1003",
      studentId: "student-ali",
      docId: "doc-os-assignment",
      options: { color: false, sides: "double", copies: 1, pages: 6 },
      status: "printing",
      createdHoursAgo: 2.6,
      payment: {
        method: "card",
        reference: "TXN-CA-7P2M5B",
        paidAt: iso(2.6),
        amount: 24,
      },
      history: [
        {
          status: "paid",
          at: iso(2.6),
          by: "student",
          note: "Card payment of Rs. 24 confirmed – awaiting vendor approval",
        },
        {
          status: "approved",
          at: iso(2.1),
          by: "vendor",
          note: "Approved by vendor – queued for the Print Agent",
        },
        {
          status: "printing",
          at: iso(0.5),
          by: "agent",
          note: "Print Agent started the job on Printer: Lab LaserJet 1020",
        },
      ],
    }),
    seedOrder({
      id: "order-1004",
      code: "PQ-1004",
      studentId: "student-sana",
      docId: "doc-final-paper",
      options: { color: false, sides: "single", copies: 3, pages: 8 },
      status: "completed",
      createdHoursAgo: 26,
      payment: {
        method: "easypaisa",
        reference: "TXN-EP-1A9C44",
        paidAt: iso(26),
        amount: 120,
      },
      history: [
        {
          status: "paid",
          at: iso(26),
          by: "student",
          note: "EasyPaisa payment of Rs. 120 confirmed – awaiting vendor approval",
        },
        {
          status: "approved",
          at: iso(25.2),
          by: "vendor",
          note: "Approved by vendor – queued for the Print Agent",
        },
        {
          status: "printing",
          at: iso(24.1),
          by: "agent",
          note: "Print Agent started the job on Printer: Lab LaserJet 1020",
        },
        {
          status: "completed",
          at: iso(24),
          by: "agent",
          note: "Printed successfully – ready for pickup at PrintHub Campus",
        },
      ],
    }),
    seedOrder({
      id: "order-1005",
      code: "PQ-1005",
      studentId: "student-ali",
      docId: "doc-final-paper",
      options: { color: true, sides: "single", copies: 1, pages: 8 },
      status: "rejected",
      createdHoursAgo: 30,
      payment: {
        method: "jazzcash",
        reference: "TXN-JZ-9T6W02",
        paidAt: iso(30),
        amount: 120,
      },
      rejectReason: "Pages 3–4 are blank / unreadable in the uploaded file. Please re-upload.",
      history: [
        {
          status: "paid",
          at: iso(30),
          by: "student",
          note: "JazzCash payment of Rs. 120 confirmed – awaiting vendor approval",
        },
        {
          status: "rejected",
          at: iso(29),
          by: "vendor",
          note: "Pages 3–4 are blank / unreadable in the uploaded file. Please re-upload.",
        },
      ],
    }),
    seedOrder({
      id: "order-1006",
      code: "PQ-1006",
      studentId: "student-sana",
      docId: "doc-ds-notes",
      options: { color: true, sides: "double", copies: 2, pages: 12 },
      status: "paid",
      createdHoursAgo: 0.1,
      payment: {
        method: "easypaisa",
        reference: "TXN-EP-3D7B10",
        paidAt: iso(0.1),
        amount: 288,
      },
      history: [
        {
          status: "paid",
          at: iso(0.1),
          by: "student",
          note: "EasyPaisa payment of Rs. 288 confirmed – awaiting vendor approval",
        },
      ],
    }),
  ];

  return {
    students,
    vendors: [vendor],
    orders,
    activeStudentId: students[0].id,
    activeVendorId: vendor.id,
    session: null,
    preferences: {},
    nextOrderNumber: 1007,
  };
}
