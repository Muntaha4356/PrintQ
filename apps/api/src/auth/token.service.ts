import { Injectable, UnauthorizedException } from "@nestjs/common";
import { createHmac, randomUUID, timingSafeEqual } from "node:crypto";
import type { Role } from "@prisma/client";

export interface TokenPayload {
  sub: string;
  role: Role;
  email: string;
  exp: number;
  jti?: string;
  purpose?: "preview";
  documentId?: string;
}

@Injectable()
export class TokenService {
  private readonly secret = process.env.JWT_SECRET ?? "printq-local-secret-change-me";
  private readonly ttlSeconds = 60 * 60 * 24 * 7;

  sign(user: { id: string; role: Role; email: string }): string {
    const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(
      JSON.stringify({
        sub: user.id,
        role: user.role,
        email: user.email,
        exp: Math.floor(Date.now() / 1000) + this.ttlSeconds,
        jti: randomUUID(),
      }),
    ).toString("base64url");
    const data = `${header}.${payload}`;
    const signature = createHmac("sha256", this.secret).update(data).digest("base64url");
    return `${data}.${signature}`;
  }

  verify(token: string): TokenPayload {
    const parts = token.split(".");
    if (parts.length !== 3) throw new UnauthorizedException("Invalid token");

    const [header, payload, signature] = parts;
    const expected = createHmac("sha256", this.secret)
      .update(`${header}.${payload}`)
      .digest("base64url");

    const providedBuf = Buffer.from(signature);
    const expectedBuf = Buffer.from(expected);
    if (
      providedBuf.length !== expectedBuf.length ||
      !timingSafeEqual(providedBuf, expectedBuf)
    ) {
      throw new UnauthorizedException("Invalid token signature");
    }

    let decoded: TokenPayload;
    try {
      decoded = JSON.parse(Buffer.from(payload, "base64url").toString("utf8")) as TokenPayload;
    } catch {
      throw new UnauthorizedException("Invalid token payload");
    }

    if (!decoded.exp || decoded.exp * 1000 < Date.now()) {
      throw new UnauthorizedException("Token has expired");
    }
    return decoded;
  }

  signDocumentPreview(user: { sub: string; role: Role; email: string }, documentId: string): string {
    const header = Buffer.from(JSON.stringify({ alg: "HS256", typ: "JWT" })).toString("base64url");
    const payload = Buffer.from(
      JSON.stringify({
        sub: user.sub,
        role: user.role,
        email: user.email,
        exp: Math.floor(Date.now() / 1000) + 90,
        jti: randomUUID(),
        purpose: "preview",
        documentId,
      }),
    ).toString("base64url");
    const data = `${header}.${payload}`;
    const signature = createHmac("sha256", this.secret).update(data).digest("base64url");
    return `${data}.${signature}`;
  }

  verifyDocumentPreview(token: string, documentId: string): TokenPayload {
    const payload = this.verify(token);
    if (payload.purpose !== "preview" || payload.documentId !== documentId) {
      throw new UnauthorizedException("Preview token is not valid for this document");
    }
    return payload;
  }
}
