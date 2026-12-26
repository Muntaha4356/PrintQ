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
  avatar?: string;
}

interface UpdatePreferencesBody {
  emailUpdates?: boolean;
  statusAlerts?: boolean;
  defaultColor?: boolean;
  defaultSides?: string;
  defaultCopies?: number | string;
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
    if (body.avatar !== undefined) {
      const avatar = body.avatar.trim();
      if (avatar && (!avatar.startsWith("/avatars/") || avatar.length > 300)) {
        throw new BadRequestException("avatar must be a valid preset asset path");
      }
      data.avatar = avatar || null;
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

  @Get("me/preferences")
  async preferences(@Req() request: AuthenticatedRequest) {
    const user = await this.prisma.user.findUnique({ where: { id: request.user!.sub } });
    if (!user) throw new NotFoundException("Account not found");
    return {
      emailUpdates: user.emailUpdates,
      statusAlerts: user.statusAlerts,
      defaultColor: user.defaultColor,
      defaultSides: user.defaultSides,
      defaultCopies: user.defaultCopies,
    };
  }

  @Patch("me/preferences")
  async updatePreferences(
    @Req() request: AuthenticatedRequest,
    @Body() body: UpdatePreferencesBody,
  ) {
    const current = await this.prisma.user.findUnique({ where: { id: request.user!.sub } });
    if (!current) throw new NotFoundException("Account not found");

    const data: Record<string, boolean | string | number> = {};
    if (typeof body.emailUpdates === "boolean") data.emailUpdates = body.emailUpdates;
    else if (body.emailUpdates !== undefined) throw new BadRequestException("emailUpdates must be a boolean");

    if (typeof body.statusAlerts === "boolean") data.statusAlerts = body.statusAlerts;
    else if (body.statusAlerts !== undefined) throw new BadRequestException("statusAlerts must be a boolean");

    if (current.role === Role.VENDOR &&
      (body.defaultColor !== undefined || body.defaultSides !== undefined || body.defaultCopies !== undefined)) {
      throw new BadRequestException("Print defaults are only available for student accounts");
    }

    if (typeof body.defaultColor === "boolean") data.defaultColor = body.defaultColor;
    else if (body.defaultColor !== undefined) throw new BadRequestException("defaultColor must be a boolean");

    if (body.defaultSides !== undefined) {
      if (body.defaultSides !== "single" && body.defaultSides !== "double") {
        throw new BadRequestException("defaultSides must be 'single' or 'double'");
      }
      data.defaultSides = body.defaultSides;
    }

    if (body.defaultCopies !== undefined) {
      const copies = Number(body.defaultCopies);
      if (!Number.isInteger(copies) || copies < 1 || copies > 99) {
        throw new BadRequestException("defaultCopies must be an integer between 1 and 99");
      }
      data.defaultCopies = copies;
    }

    const updated = await this.prisma.user.update({ where: { id: current.id }, data });
    return {
      emailUpdates: updated.emailUpdates,
      statusAlerts: updated.statusAlerts,
      defaultColor: updated.defaultColor,
      defaultSides: updated.defaultSides,
      defaultCopies: updated.defaultCopies,
    };
  }
}

@Controller("vendor")
@UseGuards(JwtAuthGuard)
export class VendorProfileController {
  constructor(private readonly prisma: PrismaService) {}

  @Get("profile")
  async profile() {
    const vendor = await this.prisma.user.findFirst({
      where: { role: Role.VENDOR },
      orderBy: { createdAt: "asc" },
      select: { id: true, name: true, shopName: true, phone: true },
    });
    if (!vendor) throw new NotFoundException("Vendor profile not found");
    return {
      id: vendor.id,
      name: vendor.name,
      shopName: vendor.shopName,
      phone: vendor.phone,
    };
  }
}
