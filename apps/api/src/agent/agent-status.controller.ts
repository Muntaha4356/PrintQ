import { Controller, Get, UseGuards } from "@nestjs/common";
import { Role } from "@prisma/client";
import { JwtAuthGuard } from "../auth/jwt-auth.guard";
import { Roles } from "../auth/roles.decorator";
import { RolesGuard } from "../auth/roles.guard";
import { AgentGateway } from "./agent.gateway";

@Controller("agent")
@UseGuards(JwtAuthGuard, RolesGuard)
export class AgentStatusController {
  constructor(private readonly agent: AgentGateway) {}

  @Get("status")
  @Roles(Role.VENDOR)
  status() {
    return this.agent.getStatus();
  }
}
