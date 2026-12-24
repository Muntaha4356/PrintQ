import {
  Controller,
  Get,
  Headers,
  Param,
  Query,
  Res,
  UnauthorizedException,
} from "@nestjs/common";
import type { Response } from "express";
import { TokenService } from "../auth/token.service";
import { DOCUMENT_CONTENT_TYPES } from "../common/serializers";
import { DocumentsService } from "../documents/documents.service";

/**
 * Agent-facing document download endpoint. Accepts the shared AGENT_TOKEN via
 * `agentToken` query, `x-agent-token` header, or a valid user JWT.
 */
@Controller("documents")
export class AgentFilesController {
  constructor(
    private readonly documents: DocumentsService,
    private readonly tokens: TokenService,
  ) {}

  @Get(":id/file")
  async download(
    @Param("id") id: string,
    @Query("agentToken") agentToken: string | undefined,
    @Headers("x-agent-token") headerToken: string | undefined,
    @Headers("authorization") authorization: string | undefined,
    @Res() response: Response,
  ) {
    const expected = process.env.AGENT_TOKEN ?? "dev-agent-token";
    let authorized =
      (Boolean(agentToken) && agentToken === expected) ||
      (Boolean(headerToken) && headerToken === expected);

    if (!authorized && authorization?.startsWith("Bearer ")) {
      try {
        this.tokens.verify(authorization.slice(7).trim());
        authorized = true;
      } catch {
        authorized = false;
      }
    }

    if (!authorized) throw new UnauthorizedException("Agent token required to download documents");

    const { document, buffer } = await this.documents.readFile(id);
    response.setHeader("Content-Type", DOCUMENT_CONTENT_TYPES[document.format]);
    response.setHeader(
      "Content-Disposition",
      `inline; filename="${encodeURIComponent(document.fileName)}"`,
    );
    response.send(buffer);
  }
}
