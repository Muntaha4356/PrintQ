import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from "@nestjs/common";
import { randomUUID } from "node:crypto";
import path from "node:path";
import { DocumentFormat, type Document, type Role } from "@prisma/client";
import { PrismaService } from "../prisma/prisma.service";
import { LocalStorageService } from "./storage/local-storage.service";
import { PDFDocument } from "pdf-lib";

export interface DocumentUser {
  sub: string;
  role: Role;
}

const EXTENSION_FORMATS: Record<string, DocumentFormat> = {
  pdf: DocumentFormat.PDF,
  docx: DocumentFormat.DOCX,
  pptx: DocumentFormat.PPTX,
};

const MAX_FILE_BYTES = 25 * 1024 * 1024;

@Injectable()
export class DocumentsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly storage: LocalStorageService,
  ) {}

  async upload(user: DocumentUser, file: Express.Multer.File | undefined, pagesInput: string | undefined) {
    if (!file) throw new BadRequestException("No file was uploaded (field name: file)");
    if (file.size > MAX_FILE_BYTES) throw new BadRequestException("File is larger than the 25 MB limit");

    const fileName = path.basename(file.originalname || "document");
    const ext = fileName.split(".").pop()?.toLowerCase() ?? "";
    const format = EXTENSION_FORMATS[ext];
    if (!format) throw new BadRequestException("Only PDF, DOCX and PPTX files are supported");

    let pages: number;
    if (format === DocumentFormat.PDF) {
      // Always derive the page count from the file itself; never trust a page
      // count supplied by the client for pricing.
      try {
        const pdf = await PDFDocument.load(file.buffer, { updateMetadata: false });
        pages = pdf.getPageCount();
        if (!Number.isInteger(pages) || pages < 1) {
          throw new Error("Invalid PDF page count");
        }
      } catch {
        throw new BadRequestException("Could not read the PDF page count");
      }
    } else if (pagesInput !== undefined && String(pagesInput).trim() !== "") {
      pages = Number.parseInt(String(pagesInput), 10);
      if (!Number.isInteger(pages) || pages < 1 || pages > 2000) {
        throw new BadRequestException("pages must be an integer between 1 and 2000");
      }
    } else {
      throw new BadRequestException("A page count is required for DOCX and PPTX uploads");
    }

    const storageKey = `documents/${randomUUID()}.${ext}`;
    await this.storage.save(storageKey, file.buffer);

    return this.prisma.document.create({
      data: {
        fileName,
        format,
        sizeBytes: file.size,
        pages,
        storageKey,
        uploadedById: user.sub,
      },
    });
  }

  async getById(id: string): Promise<Document> {
    const document = await this.prisma.document.findUnique({ where: { id } });
    if (!document) throw new NotFoundException("Document not found");
    return document;
  }

  async getAuthorized(id: string, user: DocumentUser): Promise<Document> {
    const document = await this.getById(id);
    if (user.role !== "VENDOR" && document.uploadedById !== user.sub) {
      throw new ForbiddenException("You do not have access to this document");
    }
    return document;
  }

  async readFile(id: string): Promise<{ document: Document; buffer: Buffer }> {
    const document = await this.getById(id);
    const buffer = await this.storage.read(document.storageKey);
    return { document, buffer };
  }
}
