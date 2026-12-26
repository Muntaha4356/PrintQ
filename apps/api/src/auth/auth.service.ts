import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  UnauthorizedException,
} from "@nestjs/common";
import { randomBytes, scryptSync, timingSafeEqual } from "node:crypto";
import { Prisma, Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { toPublicUser } from "../common/serializers";
import { TokenService, type TokenPayload } from "./token.service";

export interface RegisterBody {
  name?: string;
  email?: string;
  password?: string;
  role?: string;
  studentId?: string;
  phone?: string;
  department?: string;
  shopName?: string;
  printerName?: string;
}

export interface LoginBody {
  email?: string;
  password?: string;
  role?: string;
}

const EMAIL_RE = /^\S+@\S+\.\S+$/;

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly tokens: TokenService,
  ) {}

  private hashPassword(password: string): string {
    const salt = randomBytes(16).toString("hex");
    const hash = scryptSync(password, salt, 64).toString("hex");
    return `${salt}:${hash}`;
  }

  private verifyPassword(password: string, stored: string): boolean {
    const [salt, hash] = stored.split(":");
    if (!salt || !hash) return false;
    const candidate = scryptSync(password, salt, 64);
    const expected = Buffer.from(hash, "hex");
    return candidate.length === expected.length && timingSafeEqual(candidate, expected);
  }

  async register(body: RegisterBody) {
    const name = body.name?.trim().replace(/\s+/g, " ") ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";
    const roleInput = (body.role ?? "STUDENT").toUpperCase();
    const role: Role = roleInput === "VENDOR" ? Role.VENDOR : Role.STUDENT;

    if (name.length < 2) throw new BadRequestException("Name must be at least 2 characters");
    if (!EMAIL_RE.test(email)) throw new BadRequestException("Enter a valid email address");
    if (password.length < 6) {
      throw new BadRequestException("Password must be at least 6 characters");
    }
    if (roleInput !== "STUDENT" && roleInput !== "VENDOR") {
      throw new BadRequestException("Role must be student or vendor");
    }
    if (role === Role.VENDOR && !body.shopName?.trim()) {
      throw new BadRequestException("Shop name is required for vendor accounts");
    }
    if (role === Role.VENDOR) {
      // The rest of the backend assumes a single vendor: GET /vendor/profile
      // always returns the oldest vendor account, and the orders endpoints let
      // ANY vendor see and approve/reject ALL orders platform-wide (there is no
      // per-vendor scoping). Silently allowing a second vendor to register
      // would let it act on every student's orders while never being shown as
      // the vendor profile students see, so we block it here until the system
      // is redesigned for multiple vendors.
      const existingVendor = await this.prisma.user.findFirst({ where: { role: Role.VENDOR } });
      if (existingVendor) {
        throw new ConflictException(
          "A vendor account already exists. PrintQ currently supports a single vendor.",
        );
      }
    }

    try {
      const user = await this.prisma.user.create({
        data: {
          name,
          email,
          passwordHash: this.hashPassword(password),
          role,
          studentId: role === Role.STUDENT ? body.studentId?.trim() || null : null,
          phone: body.phone?.trim() || null,
          department: role === Role.STUDENT ? body.department?.trim() || null : null,
          shopName: role === Role.VENDOR ? body.shopName?.trim() ?? null : null,
          printerName: role === Role.VENDOR ? body.printerName?.trim() || null : null,
        },
      });
      return {
        token: this.tokens.sign(user),
        user: toPublicUser(user),
      };
    } catch (error) {
      if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
        throw new ConflictException("An account with this email already exists");
      }
      throw error;
    }
  }

  async login(body: LoginBody) {
    const email = body.email?.trim().toLowerCase() ?? "";
    const password = body.password ?? "";
    const roleInput = body.role?.toUpperCase();
    if (!EMAIL_RE.test(email) || !password) {
      throw new BadRequestException("Email and password are required");
    }

    const user = await this.prisma.user.findUnique({ where: { email } });
    if (!user || !this.verifyPassword(password, user.passwordHash)) {
      throw new UnauthorizedException("Invalid email or password");
    }
    if (roleInput !== undefined) {
      if (roleInput !== "STUDENT" && roleInput !== "VENDOR") {
        throw new BadRequestException("Role must be student or vendor");
      }
      if (roleInput !== user.role) {
        throw new ForbiddenException("The selected role does not match this account");
      }
    }

    return {
      token: this.tokens.sign(user),
      user: toPublicUser(user),
    };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new UnauthorizedException("Account not found");
    return toPublicUser(user);
  }

  async logout(payload: TokenPayload): Promise<void> {
    if (!payload.jti) return;
    await this.prisma.revokedToken.upsert({
      where: { jti: payload.jti },
      create: {
        jti: payload.jti,
        userId: payload.sub,
        expiresAt: new Date(payload.exp * 1000),
      },
      update: {
        expiresAt: new Date(payload.exp * 1000),
      },
    });
  }
}
