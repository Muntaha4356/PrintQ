import {
  Body,
  Controller,
  Get,
  Param,
  Post,
  Req,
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

interface UploadBody {
  pages?: string;
}

@Controller("documents")
@UseGuards(JwtAuthGuard, RolesGuard)
export class DocumentsController {
  constructor(private readonly documents: DocumentsService) {}

  @Post()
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
  async get(@Param("id") id: string, @Req() request: AuthenticatedRequest) {
    const document = await this.documents.getAuthorized(id, request.user!);
    return serializeDocument(document);
  }

  @Get(":id/preview")
  async preview(
    @Param("id") id: string,
    @Req() request: AuthenticatedRequest,
    @Res() response: Response,
  ) {
    const document = await this.documents.getAuthorized(id, request.user!);
    const { buffer } = await this.documents.readFile(document.id);
    response.setHeader("Content-Type", DOCUMENT_CONTENT_TYPES[document.format]);
    response.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(document.fileName)}"`,
    );
    response.send(buffer);
  }
}
