import {
  Body,
  Controller,
  Get,
  Param,
  Patch,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Role } from "@prisma/client";
import { serializeOrder } from "../common/serializers";
import { JwtAuthGuard, type AuthenticatedRequest } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { AgentGateway } from "../agent/agent.gateway";
import { OrdersService, type CreateOrderBody } from "./orders.service";

interface RejectBody {
  reason?: string;
}

interface StatusBody {
  status?: string;
  note?: string;
}

@Controller("orders")
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly agentGateway: AgentGateway,
  ) {}

  @Post()
  async create(@Req() request: AuthenticatedRequest, @Body() body: CreateOrderBody) {
    const order = await this.orders.create(request.user!, body ?? {});
    return serializeOrder(order);
  }

  @Get()
  async list(
    @Req() request: AuthenticatedRequest,
    @Query("status") status?: string,
    @Query("q") q?: string,
    @Query("page") page?: string,
    @Query("pageSize") pageSize?: string,
  ) {
    const orders = await this.orders.findAll(request.user!, status, q, page, pageSize);
    return orders.map(serializeOrder);
  }

  @Get("summary")
  async summary(@Req() request: AuthenticatedRequest) {
    return this.orders.summary(request.user!);
  }

  @Get(":id")
  async get(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    const order = await this.orders.findOne(id, request.user!);
    return serializeOrder(order);
  }

  @Patch(":id/approve")
  @Roles(Role.VENDOR)
  async approve(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    const order = await this.orders.approve(id, request.user!);
    this.agentGateway.dispatchOrder(order);
    return serializeOrder(order);
  }

  @Patch(":id/reject")
  @Roles(Role.VENDOR)
  async reject(
    @Param("id") id: string,
    @Req() request: AuthenticatedRequest,
    @Body() body: RejectBody,
  ) {
    const order = await this.orders.reject(id, request.user!, body?.reason);
    return serializeOrder(order);
  }

  @Patch(":id/status")
  @Roles(Role.VENDOR)
  async updateStatus(
    @Param("id") id: string,
    @Req() request: AuthenticatedRequest,
    @Body() body: StatusBody,
  ) {
    const order = await this.orders.updateStatus(id, request.user!, body?.status, body?.note);
    return serializeOrder(order);
  }
}
