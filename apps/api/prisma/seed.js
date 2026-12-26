/**
 * Demo seed data for PrintQ.
 *
 * Usage (from apps/api, after `npx prisma migrate deploy`):
 *   npx prisma db seed
 *
 * Creates:
 *   - one vendor account (the backend only supports a single vendor)
 *   - two student accounts
 *   - a handful of orders across every status, so the frontend has real
 *     dashboard/order data to show immediately after a fresh deploy.
 *
 * Safe to re-run: it skips creating a user whose email already exists, and
 * only adds the sample orders the first time (when there are none yet).
 */
const { PrismaClient, Role, OrderStatus, DocumentFormat } = require("@prisma/client");
const { randomBytes, randomUUID, scryptSync } = require("node:crypto");

const prisma = new PrismaClient();

function hashPassword(password) {
  const salt = randomBytes(16).toString("hex");
  const hash = scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${hash}`;
}

const DEMO_PASSWORD = "password123";

async function upsertUser(data) {
  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) return existing;
  return prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      passwordHash: hashPassword(DEMO_PASSWORD),
      role: data.role,
      studentId: data.studentId,
      department: data.department,
      shopName: data.shopName,
      printerName: data.printerName,
      phone: "0300-0000000",
    },
  });
}

async function makeDocument(owner, fileName, pages) {
  return prisma.document.create({
    data: {
      fileName,
      format: DocumentFormat.PDF,
      sizeBytes: pages * 20_000,
      pages,
      // Seed data has no real file on disk; these orders are for demo
      // dashboard display only, not for actually downloading/printing.
      storageKey: `documents/seed-${randomUUID()}.pdf`,
      uploadedById: owner.id,
    },
  });
}

async function makeOrder(opts) {
  const rate = opts.color ? (opts.sides === "double" ? 12 : 15) : opts.sides === "double" ? 4 : 5;
  const total = rate * opts.document.pages * opts.copies;
  const history = [
    {
      status: OrderStatus.PAID,
      actor: "STUDENT",
      note: `EasyPaisa payment of Rs. ${total} confirmed – awaiting vendor approval`,
    },
  ];
  if ([OrderStatus.APPROVED, OrderStatus.PRINTING, OrderStatus.COMPLETED].includes(opts.status)) {
    history.push({ status: OrderStatus.APPROVED, actor: "VENDOR", note: "Approved by vendor – queued for the Print Agent" });
  }
  if ([OrderStatus.PRINTING, OrderStatus.COMPLETED].includes(opts.status)) {
    history.push({ status: OrderStatus.PRINTING, actor: "AGENT", note: "Print Agent started the job" });
  }
  if (opts.status === OrderStatus.COMPLETED) {
    history.push({ status: OrderStatus.COMPLETED, actor: "AGENT", note: "Printed successfully – ready for pickup" });
  }
  if (opts.status === OrderStatus.REJECTED) {
    history.push({ status: OrderStatus.REJECTED, actor: "VENDOR", note: opts.rejectReason || "Rejected by vendor" });
  }

  return prisma.order.create({
    data: {
      code: opts.code,
      studentId: opts.student.id,
      documentId: opts.document.id,
      status: opts.status,
      color: opts.color,
      sides: opts.sides,
      copies: opts.copies,
      pages: opts.document.pages,
      total,
      rejectReason: opts.status === OrderStatus.REJECTED ? opts.rejectReason || "Rejected by vendor" : null,
      payment: {
        create: {
          method: "easypaisa",
          reference: `TXN-EA-${randomBytes(3).toString("hex").toUpperCase()}`,
          amount: total,
        },
      },
      events: { create: history },
    },
  });
}

async function main() {
  console.log("Seeding PrintQ demo data...");

  const vendor = await upsertUser({
    name: "Campus Print Shop",
    email: "vendor@printq.demo",
    role: Role.VENDOR,
    shopName: "Campus Print Shop",
    printerName: "HP LaserJet Pro (Front Desk)",
  });

  const student1 = await upsertUser({
    name: "Ayesha Khan",
    email: "student1@printq.demo",
    role: Role.STUDENT,
    studentId: "2021-CS-101",
    department: "Computer Science",
  });

  const student2 = await upsertUser({
    name: "Bilal Ahmed",
    email: "student2@printq.demo",
    role: Role.STUDENT,
    studentId: "2021-EE-045",
    department: "Electrical Engineering",
  });

  console.log(`Vendor:   ${vendor.email}`);
  console.log(`Student1: ${student1.email}`);
  console.log(`Student2: ${student2.email}`);
  console.log(`(all demo accounts use the password: ${DEMO_PASSWORD})`);

  const existingOrders = await prisma.order.count();
  if (existingOrders > 0) {
    console.log(`Skipping sample orders — ${existingOrders} order(s) already exist.`);
    await prisma.$disconnect();
    return;
  }

  const doc1 = await makeDocument(student1, "Assignment-3.pdf", 8);
  const doc2 = await makeDocument(student1, "Lab-Report.pdf", 4);
  const doc3 = await makeDocument(student2, "Thesis-Draft.pdf", 42);
  const doc4 = await makeDocument(student2, "Slides.pdf", 12);

  await makeOrder({ student: student1, document: doc1, code: "PQ-1001", status: OrderStatus.COMPLETED, color: false, sides: "single", copies: 2 });
  await makeOrder({ student: student1, document: doc2, code: "PQ-1002", status: OrderStatus.PRINTING, color: false, sides: "double", copies: 1 });
  await makeOrder({ student: student2, document: doc3, code: "PQ-1003", status: OrderStatus.APPROVED, color: false, sides: "double", copies: 3 });
  await makeOrder({ student: student2, document: doc4, code: "PQ-1004", status: OrderStatus.PAID, color: true, sides: "single", copies: 1 });
  await makeOrder({
    student: student1,
    document: doc2,
    code: "PQ-1005",
    status: OrderStatus.REJECTED,
    color: false,
    sides: "single",
    copies: 1,
    rejectReason: "Printer out of toner, please resubmit",
  });

  console.log("Created 5 sample orders (PQ-1001 .. PQ-1005) across PAID/APPROVED/PRINTING/COMPLETED/REJECTED.");
  await prisma.$disconnect();
}

main().catch(async (error) => {
  console.error(error);
  await prisma.$disconnect();
  process.exit(1);
});
