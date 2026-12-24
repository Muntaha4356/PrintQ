import { Injectable, OnModuleDestroy, OnModuleInit } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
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
  }

  async onModuleDestroy(): Promise<void> {
    await this.$disconnect().catch(() => undefined);
  }
}
