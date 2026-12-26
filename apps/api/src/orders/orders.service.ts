import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomBytes } from "node:crypto";
import { OrderStatus, Prisma, Role, type Order } from "@prisma/client";
import { calculatePrice, type PricingInput } from "../common/pricing";
import { PrismaService } from "../prisma/prisma.service";

export interface OrderUser {
  sub: string;
  role: Role;
}

export interface CreateOrderBody {
  documentId?: string;
  color?: boolean;
  sides?: string;
  copies?: number | string;
  paymentMethod?: string;
}

const PAYMENT_LABELS: Record<string, string> = {
  easypaisa: "EasyPaisa",
  jazzcash: "JazzCash",
  card: "Card",
};

const PAYMENT_METHODS = Object.keys(PAYMENT_LABELS);

export const ORDER_INCLUDE = {
  document: true,
  student: { select: { id: true, name: true, email: true, studentId: true } },
  payment: true,
  events: { orderBy: { createdAt: "asc" } },
} satisfies Prisma.OrderInclude;

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  private async nextOrderCode(): Promise<string> {
    for (let attempt = 0; attempt < 5; attempt++) {
      const count = await this.prisma.order.count();
      const code = `PQ-${1001 + count + attempt}`;
      const existing = await this.prisma.order.findUnique({ where: { code } });
      if (!existing) return code;
    }
    return `PQ-${Date.now().toString().slice(-6)}`;
  }

  async create(user: OrderUser, body: CreateOrderBody) {
    const documentId = body.documentId?.trim();
    if (!documentId) throw new BadRequestException("documentId is required");

    const document = await this.prisma.document.findUnique({ where: { id: documentId } });
    if (!document) throw new NotFoundException("Document not found");
    if (document.uploadedById !== user.sub) {
      throw new ForbiddenException("You can only order your own documents");
    }

    const sides = body.sides === "double" ? "double" : body.sides === "single" ? "single" : null;
    if (!sides) throw new BadRequestException("sides must be 'single' or 'double'");
    const copies = Number(body.copies ?? 1);
    const color = Boolean(body.color);
    const pricingInput: PricingInput = { color, sides, copies, pages: document.pages };

    let breakdown;
    try {
      breakdown = calculatePrice(pricingInput);
    } catch (error) {
      throw new BadRequestException(error instanceof Error ? error.message : "Invalid print options");
    }

    const method = (body.paymentMethod ?? "easypaisa").toLowerCase();
    if (!PAYMENT_METHODS.includes(method)) {
      throw new BadRequestException("paymentMethod must be easypaisa, jazzcash or card");
    }
    const methodLabel = PAYMENT_LABELS[method];
    const code = await this.nextOrderCode();
    const reference = `TXN-${method.slice(0, 2).toUpperCase()}-${randomBytes(3).toString("hex").toUpperCase()}`;

    return this.prisma.order.create({
      data: {
        code,
        studentId: user.sub,
        documentId: document.id,
        status: OrderStatus.PAID,
        color,
        sides,
        copies,
        pages: document.pages,
        total: breakdown.total,
        payment: {
          create: {
            method,
            reference,
            amount: breakdown.total,
          },
        },
        events: {
          create: {
            status: OrderStatus.PAID,
            actor: "STUDENT",
            note: `${methodLabel} payment of Rs. ${breakdown.total} confirmed – awaiting vendor approval`,
          },
        },
      },
      include: ORDER_INCLUDE,
    });
  }

  async findAll(
    user: OrderUser,
    status?: string,
    q?: string,
    pageInput?: string,
    pageSizeInput?: string,
  ) {
    const where: Prisma.OrderWhereInput = {};
    if (user.role === Role.STUDENT) where.studentId = user.sub;
    if (status) {
      const normalized = status.toUpperCase();
      if (Object.values(OrderStatus).includes(normalized as OrderStatus)) {
        where.status = normalized as OrderStatus;
      }
    }
    const search = q?.trim();
    if (search) {
      const textMatches: Prisma.OrderWhereInput[] = [
        { code: { contains: search, mode: "insensitive" } },
        { document: { fileName: { contains: search, mode: "insensitive" } } },
      ];
      if (user.role === Role.VENDOR) {
        textMatches.push({ student: { name: { contains: search, mode: "insensitive" } } });
      }
      where.OR = textMatches;
    }

    // The frontend has no pagination UI yet, so a caller that supplies neither
    // `page` nor `pageSize` gets every matching order (previously this silently
    // defaulted to pageSize=20, which would hide orders past the first page
    // from the vendor dashboard with no way to reach them). Pagination still
    // works for callers that explicitly ask for it.
    if (pageInput === undefined && pageSizeInput === undefined) {
      return this.prisma.order.findMany({
        where,
        include: ORDER_INCLUDE,
        orderBy: { createdAt: "desc" },
      });
    }

    const page = pageInput ? Number(pageInput) : 1;
    const pageSize = pageSizeInput ? Number(pageSizeInput) : 20;
    if (!Number.isInteger(page) || page < 1) {
      throw new BadRequestException("page must be a positive integer");
    }
    if (!Number.isInteger(pageSize) || pageSize < 1 || pageSize > 100) {
      throw new BadRequestException("pageSize must be an integer between 1 and 100");
    }
    return this.prisma.order.findMany({
      where,
      include: ORDER_INCLUDE,
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    });
  }

  async summary(user: OrderUser) {
    const where: Prisma.OrderWhereInput =
      user.role === Role.STUDENT ? { studentId: user.sub } : {};

    const groups = await this.prisma.order.groupBy({
      by: ["status"],
      where,
      _count: { _all: true },
      _sum: { total: true },
    });

    const counts = {
      paid: 0,
      approved: 0,
      printing: 0,
      completed: 0,
      rejected: 0,
      all: 0,
    };
    // Rejected orders are excluded from both fields below: the frontend's own
    // "Total spent" / "Order value" stat cards filter out rejected orders
    // (see profile-page.tsx / student/page.tsx), so the API must match that or
    // the two will disagree once this endpoint is wired up. `orderValue` is
    // kept as an alias of `totalSpent` for API-consumer clarity (vendor side
    // calls it "Order value", student side calls it "Total spent" – same
    // underlying number).
    let totalSpent = 0;
    for (const group of groups) {
      const key = group.status.toLowerCase() as keyof typeof counts;
      if (key !== "all") {
        counts[key] = group._count._all;
        counts.all += group._count._all;
      }
      if (group.status !== OrderStatus.REJECTED) totalSpent += group._sum.total ?? 0;
    }

    const activeOrders = counts.paid + counts.approved + counts.printing;
    const completedOrders = counts.completed;

    return {
      counts,
      activeOrders,
      completedOrders,
      totalOrders: counts.all,
      totalSpent,
      orderValue: totalSpent,
    };
  }

  async findOne(id: string, user: OrderUser) {
    const order = await this.prisma.order.findUnique({ where: { id }, include: ORDER_INCLUDE });
    if (!order) throw new NotFoundException("Order not found");
    if (user.role === Role.STUDENT && order.studentId !== user.sub) {
      throw new ForbiddenException("You do not have access to this order");
    }
    return order;
  }

  async approve(id: string, user: OrderUser) {
    if (user.role !== Role.VENDOR) throw new ForbiddenException("Only vendors can approve orders");
    const order = await this.prisma.order.findUnique({ where: { id }, include: ORDER_INCLUDE });
    if (!order) throw new NotFoundException("Order not found");
    if (order.status !== OrderStatus.PAID) {
      throw new BadRequestException("Only paid orders awaiting approval can be approved");
    }

    return this.prisma.order.update({
      where: { id },
      data: {
        status: OrderStatus.APPROVED,
        events: {
          create: {
            status: OrderStatus.APPROVED,
            actor: "VENDOR",
            note: "Approved by vendor – queued for the Print Agent",
          },
        },
      },
      include: ORDER_INCLUDE,
    });
  }

  async reject(id: string, user: OrderUser, reasonInput?: string) {
    if (user.role !== Role.VENDOR) throw new ForbiddenException("Only vendors can reject orders");
    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException("Order not found");
    if (order.status !== OrderStatus.PAID) {
      throw new BadRequestException("Only paid orders awaiting approval can be rejected");
    }
    const reason = reasonInput?.trim() || "Rejected by vendor";

    return this.prisma.order.update({
      where: { id },
      data: {
        status: OrderStatus.REJECTED,
        rejectReason: reason,
        events: {
          create: {
            status: OrderStatus.REJECTED,
            actor: "VENDOR",
            note: reason,
          },
        },
      },
      include: ORDER_INCLUDE,
    });
  }

  async updateStatus(id: string, user: OrderUser, statusInput?: string, noteInput?: string) {
    if (user.role !== Role.VENDOR) throw new ForbiddenException("Only vendors can update order status");
    const status = statusInput?.toUpperCase() as OrderStatus | undefined;
    if (!status || !Object.values(OrderStatus).includes(status)) {
      throw new BadRequestException("status must be PRINTING, COMPLETED or REJECTED");
    }
    if (status !== OrderStatus.PRINTING && status !== OrderStatus.COMPLETED && status !== OrderStatus.REJECTED) {
      throw new BadRequestException("Use approve/reject endpoints for PAID orders");
    }

    const order = await this.prisma.order.findUnique({ where: { id } });
    if (!order) throw new NotFoundException("Order not found");

    const allowed: Record<OrderStatus, OrderStatus[]> = {
      [OrderStatus.PAID]: [],
      [OrderStatus.APPROVED]: [OrderStatus.PRINTING, OrderStatus.REJECTED],
      [OrderStatus.PRINTING]: [OrderStatus.COMPLETED, OrderStatus.REJECTED],
      [OrderStatus.COMPLETED]: [],
      [OrderStatus.REJECTED]: [],
    };
    if (!allowed[order.status].includes(status)) {
      throw new BadRequestException(`Cannot change order from ${order.status} to ${status}`);
    }

    const note = noteInput?.trim() || `Status updated to ${status.toLowerCase()} by vendor`;
    const rejectReason = status === OrderStatus.REJECTED ? note : order.rejectReason;

    return this.prisma.order.update({
      where: { id },
      data: {
        status,
        rejectReason,
        events: {
          create: {
            status,
            actor: "VENDOR",
            note,
          },
        },
      },
      include: ORDER_INCLUDE,
    });
  }
}
