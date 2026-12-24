import {
  BadRequestException,
  Body,
  Controller,
  Get,
  NotFoundException,
  Patch,
  Req,
  UseGuards,
} from "@nestjs/common";
import { Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { toPublicUser } from "../common/serializers";
import { JwtAuthGuard, type AuthenticatedRequest } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";

interface UpdateProfileBody {
  name?: string;
  studentId?: string;
  department?: string;
  phone?: string;
  shopName?: string;
  printerName?: string;
}

@Controller("users")
@UseGuards(JwtAuthGuard, RolesGuard)
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("me")
  async me(@Req() request: AuthenticatedRequest) {
    const user = await this.prisma.user.findUnique({ where: { id: request.user!.sub } });
    if (!user) throw new NotFoundException("Account not found");
    return toPublicUser(user);
  }

  @Patch("me")
  async updateMe(@Req() request: AuthenticatedRequest, @Body() body: UpdateProfileBody) {
    const current = await this.prisma.user.findUnique({ where: { id: request.user!.sub } });
    if (!current) throw new NotFoundException("Account not found");

    const data: Record<string, string | null> = {};
    const trimOrNull = (value: string | undefined) =>
      value === undefined ? undefined : value.trim() || null;

    if (body.name !== undefined) {
      const name = body.name.trim().replace(/\s+/g, " ");
      if (name.length < 2) throw new BadRequestException("Name must be at least 2 characters");
      data.name = name;
    }
    const phone = trimOrNull(body.phone);
    if (phone !== undefined) data.phone = phone;

    if (current.role === Role.STUDENT) {
      const studentId = trimOrNull(body.studentId);
      if (studentId !== undefined) data.studentId = studentId;
      const department = trimOrNull(body.department);
      if (department !== undefined) data.department = department;
    } else {
      const shopName = trimOrNull(body.shopName);
      if (shopName !== undefined) data.shopName = shopName;
      const printerName = trimOrNull(body.printerName);
      if (printerName !== undefined) data.printerName = printerName;
    }

    const updated = await this.prisma.user.update({
      where: { id: current.id },
      data,
    });
    return toPublicUser(updated);
  }
}
