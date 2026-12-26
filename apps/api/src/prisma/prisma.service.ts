import { Injectable, Logger, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

const REVOKED_TOKEN_CLEANUP_INTERVAL_MS = 60 * 60 * 1000; // 1 hour

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  private readonly logger = new Logger(PrismaService.name);
  private cleanupTimer?: ReturnType<typeof setInterval>;

  async onModuleInit(): Promise<void> {
    try {
      await this.$connect();
      console.log("[Prisma] Connected to PostgreSQL");
    } catch (error) {
      console.warn(
        "[Prisma] Could not connect to PostgreSQL. Set DATABASE_URL and start PostgreSQL, then restart the API.",
        error instanceof Error ? error.message : error,
      );
    }

    // RevokedToken rows exist only to block a JTI until its JWT would have
    // expired anyway; past that point they're dead weight. Sweep them
    // periodically instead of letting the table grow forever.
    void this.cleanupExpiredRevokedTokens();
    this.cleanupTimer = setInterval(() => {
      void this.cleanupExpiredRevokedTokens();
    }, REVOKED_TOKEN_CLEANUP_INTERVAL_MS);
    this.cleanupTimer.unref?.();
  }

  private async cleanupExpiredRevokedTokens(): Promise<void> {
    try {
      const { count } = await this.revokedToken.deleteMany({
        where: { expiresAt: { lt: new Date() } },
      });
      if (count > 0) this.logger.log(`Cleaned up ${count} expired revoked token(s)`);
    } catch (error) {
      this.logger.warn(`RevokedToken cleanup failed: ${String(error)}`);
    }
  }

  async onModuleDestroy(): Promise<void> {
    if (this.cleanupTimer) clearInterval(this.cleanupTimer);
    await this.$disconnect().catch(() => undefined);
  }
}
