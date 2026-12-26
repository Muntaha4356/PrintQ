import {
  Injectable,
  Logger,
  OnApplicationBootstrap,
  OnModuleDestroy,
} from "@nestjs/common";
import { HttpAdapterHost } from "@nestjs/core";
import { OrderStatus, Prisma } from "@prisma/client";
import type { Server } from "node:http";
import { WebSocketServer, WebSocket } from "ws";
import { PrismaService } from "../prisma/prisma.service";

type OrderWithDocument = Prisma.OrderGetPayload<{ include: { document: true } }>;

interface AgentInfo {
  printer: string;
  connectedAt: Date;
  /** Jobs already sent to this specific connection, so a register-time resend
   * does not duplicate a job pushed moments earlier on the same socket. This is
   * scoped per-connection (not global) so that a reconnecting agent always gets
   * a fresh resend of anything still outstanding in the database. */
  sentJobs: Set<string>;
}

interface AgentMessage {
  type?: string;
  token?: string;
  printer?: string;
  jobId?: string;
  message?: string;
}

@Injectable()
export class AgentGateway implements OnApplicationBootstrap, OnModuleDestroy {
  private readonly logger = new Logger(AgentGateway.name);
  private wss?: WebSocketServer;
  private readonly clients = new Map<WebSocket, AgentInfo>();

  constructor(
    private readonly adapterHost: HttpAdapterHost,
    private readonly prisma: PrismaService,
  ) {}

  private agentToken(): string {
    return process.env.AGENT_TOKEN ?? "dev-agent-token";
  }

  onApplicationBootstrap(): void {
    const httpServer = this.adapterHost.httpAdapter?.getHttpServer() as Server | undefined;
    if (!httpServer) return;

    this.wss = new WebSocketServer({ server: httpServer, path: "/agent" });
    this.wss.on("connection", (socket) => this.handleConnection(socket));
    const publicHost = process.env.PUBLIC_API_URL;
    this.logger.log(
      `Print Agent WebSocket listening at /agent${publicHost ? ` (${publicHost.replace(/^http/, "ws")}/agent)` : ""}`,
    );
  }

  onModuleDestroy(): void {
    for (const socket of this.clients.keys()) {
      try {
        socket.terminate();
      } catch {
        // ignore
      }
    }
    this.clients.clear();
    this.wss?.close();
  }

  private send(socket: WebSocket, payload: Record<string, unknown>): void {
    if (socket.readyState !== WebSocket.OPEN) return;
    try {
      socket.send(JSON.stringify(payload));
    } catch (error) {
      this.logger.warn(`Could not send WS message: ${String(error)}`);
    }
  }

  private handleConnection(socket: WebSocket): void {
    socket.on("message", (raw) => {
      void this.handleMessage(socket, raw.toString());
    });
    socket.on("close", () => {
      const info = this.clients.get(socket);
      this.clients.delete(socket);
      if (info) this.logger.log(`Agent disconnected (printer: ${info.printer})`);
    });
    socket.on("error", () => {
      this.clients.delete(socket);
    });
  }

  private async handleMessage(socket: WebSocket, raw: string): Promise<void> {
    let message: AgentMessage;
    try {
      message = JSON.parse(raw) as AgentMessage;
    } catch {
      this.send(socket, { type: "error", message: "Invalid JSON message" });
      return;
    }

    if (message.type === "ping") {
      this.send(socket, { type: "pong" });
      return;
    }

    if (message.type === "register") {
      if (String(message.token ?? "") !== this.agentToken()) {
        this.send(socket, { type: "register_failed", message: "Invalid agent token" });
        socket.close(1008, "Unauthorized");
        return;
      }
      const printer = String(message.printer ?? "default").slice(0, 120);
      this.clients.set(socket, { printer, connectedAt: new Date(), sentJobs: new Set() });
      this.send(socket, {
        type: "registered",
        printer,
        message: "Connected to PrintQ backend",
      });
      this.logger.log(`Agent registered (printer: ${printer})`);

      try {
        // Resend anything still outstanding: orders approved but never picked up
        // (e.g. the previous agent connection died before sending job_started),
        // and orders left mid-print by a previous connection (job_started was
        // acked but job_completed/job_failed never arrived) are retried too.
        const pending = await this.prisma.order.findMany({
          where: { status: { in: [OrderStatus.APPROVED, OrderStatus.PRINTING] } },
          include: { document: true },
          orderBy: { updatedAt: "asc" },
        });
        for (const order of pending) this.sendJobTo(order, socket);
      } catch (error) {
        this.logger.warn(`Could not fetch pending approved orders: ${String(error)}`);
      }
      return;
    }

    if (
      message.type === "job_started" ||
      message.type === "job_completed" ||
      message.type === "job_failed"
    ) {
      const jobId = String(message.jobId ?? "");
      if (!jobId) return;
      const printer = this.clients.get(socket)?.printer ?? "printer";
      try {
        if (message.type === "job_started") await this.markStarted(jobId, printer);
        if (message.type === "job_completed") await this.markCompleted(jobId);
        if (message.type === "job_failed") {
          await this.markFailed(jobId, String(message.message ?? "Unknown printer error"));
        }
      } catch (error) {
        this.logger.warn(`Failed to update order ${jobId}: ${String(error)}`);
      }
    }
  }

  /** Dispatch an approved order to the connected Print Agent (first open connection). */
  async getStatus(): Promise<{
    connected: boolean;
    printer: string | null;
    connectedAt: string | null;
    pendingJobs: number;
  }> {
    const openClients = [...this.clients.entries()].filter(
      ([socket]) => socket.readyState === WebSocket.OPEN,
    );
    const first = openClients[0]?.[1];
    const pendingJobs = await this.prisma.order.count({
      where: { status: OrderStatus.APPROVED },
    });
    return {
      connected: openClients.length > 0,
      printer: first?.printer ?? null,
      connectedAt: first?.connectedAt.toISOString() ?? null,
      pendingJobs,
    };
  }

  dispatchOrder(order: OrderWithDocument): void {
    const socket = [...this.clients.keys()].find((client) => client.readyState === WebSocket.OPEN);
    if (!socket) {
      this.logger.log(`No Print Agent connected – order ${order.id} stays queued until an agent connects`);
      return;
    }
    this.sendJobTo(order, socket);
  }

  private sendJobTo(order: OrderWithDocument, socket: WebSocket): void {
    if (socket.readyState !== WebSocket.OPEN) return;
    const info = this.clients.get(socket);
    if (!info) return;
    if (info.sentJobs.has(order.id)) return;

    info.sentJobs.add(order.id);
    this.send(socket, {
      type: "print_job",
      jobId: order.id,
      orderId: order.id,
      fileName: order.document.fileName,
      downloadUrl: `/api/documents/${order.documentId}/file?agentToken=${encodeURIComponent(
        this.agentToken(),
      )}`,
      options: {
        color: order.color,
        sides: order.sides,
        copies: order.copies,
        pages: order.pages,
      },
    });
    this.logger.log(
      `Dispatched job ${order.id} (${order.document.fileName}) to Print Agent (${this.clients.get(socket)?.printer ?? "printer"})`,
    );
  }

  private async markStarted(jobId: string, printer: string): Promise<void> {
    const updated = await this.prisma.order.updateMany({
      where: { id: jobId, status: OrderStatus.APPROVED },
      data: { status: OrderStatus.PRINTING },
    });
    if (updated.count > 0) {
      await this.prisma.orderEvent.create({
        data: {
          orderId: jobId,
          status: OrderStatus.PRINTING,
          actor: "AGENT",
          note: `Print Agent started the job on Printer: ${printer}`,
        },
      });
      this.logger.log(`Job ${jobId} started on printer ${printer}`);
    }
  }

  private async markCompleted(jobId: string): Promise<void> {
    const updated = await this.prisma.order.updateMany({
      where: { id: jobId, status: OrderStatus.PRINTING },
      data: { status: OrderStatus.COMPLETED },
    });
    if (updated.count > 0) {
      await this.prisma.orderEvent.create({
        data: {
          orderId: jobId,
          status: OrderStatus.COMPLETED,
          actor: "AGENT",
          note: "Printed successfully – ready for pickup",
        },
      });
      this.logger.log(`Job ${jobId} completed`);
    }
  }

  private async markFailed(jobId: string, message: string): Promise<void> {
    const order = await this.prisma.order.findUnique({ where: { id: jobId } });
    if (!order) return;
    if (order.status !== OrderStatus.APPROVED && order.status !== OrderStatus.PRINTING) return;

    const reason = `Printing error: ${message.slice(0, 400)}`;
    await this.prisma.order.update({
      where: { id: jobId },
      data: { status: OrderStatus.REJECTED, rejectReason: reason },
    });
    await this.prisma.orderEvent.create({
      data: {
        orderId: jobId,
        status: OrderStatus.REJECTED,
        actor: "AGENT",
        note: reason,
      },
    });
    this.logger.warn(`Job ${jobId} failed: ${reason}`);
  }
}
