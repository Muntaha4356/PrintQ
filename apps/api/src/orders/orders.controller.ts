import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Query,
  Req,
  UseGuards,
} from "@nestjs/common";
import { serializeOrder } from "../common/serializers";
import { JwtAuthGuard, type AuthenticatedRequest } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { AgentGateway } from "../agent/agent.gateway";
import { OrdersService, type CreateOrderBody } from "./orders.service";

@Controller("orders")
@UseGuards(JwtAuthGuard, RolesGuard)
export class OrdersController {
  constructor(
    private readonly orders: OrdersService,
    private readonly agentGateway: AgentGateway,
  ) {}

  @Post()
  async create(@Req() request: AuthenticatedRequest, @Body() body: CreateOrderBody) {
    const created = await this.orders.create(request.user!, body ?? {});
    const order = await this.orders.autoQueue(created.id);
    this.agentGateway.dispatchOrder(order);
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
}
