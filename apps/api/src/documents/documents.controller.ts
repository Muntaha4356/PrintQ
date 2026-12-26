import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
  Query,
  Res,
  UploadedFile,
  UseGuards,
  UseInterceptors,
} from "@nestjs/common";
import { FileInterceptor } from "@nestjs/platform-express";
import { memoryStorage } from "multer";
import type { Response } from "express";
import { Role } from "@prisma/client";
import { JwtAuthGuard, type AuthenticatedRequest } from "../auth/jwt-auth.guard";
import { RolesGuard } from "../auth/roles.guard";
import { Roles } from "../auth/roles.decorator";
import { DOCUMENT_CONTENT_TYPES, serializeDocument } from "../common/serializers";
import { DocumentsService } from "./documents.service";
import { TokenService } from "../auth/token.service";
import { UnauthorizedException } from "@nestjs/common";

interface UploadBody {
  pages?: string;
}

@Controller("documents")
export class DocumentsController {
  constructor(
    private readonly documents: DocumentsService,
    private readonly tokens: TokenService,
  ) {}

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.STUDENT)
  @UseInterceptors(
    FileInterceptor("file", {
      storage: memoryStorage(),
      limits: { fileSize: 25 * 1024 * 1024 },
    }),
  )
  async upload(
    @UploadedFile() file: Express.Multer.File,
    @Body() body: UploadBody,
    @Req() request: AuthenticatedRequest,
  ) {
    const document = await this.documents.upload(request.user!, file, body?.pages);
    return serializeDocument(document);
  }

  @Get(":id")
  @UseGuards(JwtAuthGuard, RolesGuard)
  async get(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    const document = await this.documents.getAuthorized(id, request.user!);
    return serializeDocument(document);
  }

  @Get(":id/preview-token")
  @UseGuards(JwtAuthGuard, RolesGuard)
  async previewToken(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    const document = await this.documents.getAuthorized(id, request.user!);
    return {
      token: this.tokens.signDocumentPreview(request.user!, document.id),
      expiresIn: 90,
    };
  }

  @Get(":id/preview")
  async preview(
    @Param("id") id: string,
    @Req() request: AuthenticatedRequest & { headers: Record<string, string | string[] | undefined> },
    @Query("token") token: string | undefined,
    @Res() response: Response,
  ) {
    let payload;
    if (token) {
      payload = this.tokens.verifyDocumentPreview(token, id);
    } else {
      const header = request.headers?.authorization;
      const authorization = Array.isArray(header) ? header[0] : header;
      if (!authorization?.startsWith("Bearer ")) {
        throw new UnauthorizedException("Bearer token or preview token required");
      }
      payload = this.tokens.verify(authorization.slice(7).trim());
    }

    const document = await this.documents.getAuthorized(id, payload);
    const { buffer } = await this.documents.readFile(document.id);
    response.setHeader("Content-Type", DOCUMENT_CONTENT_TYPES[document.format]);
    response.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(document.fileName)}"`,
    );
    response.send(buffer);
  }
}
