import { Module } from "@nestjs/common";
import { HealthController } from "./health.controller";
import { PrismaModule } from "./prisma/prisma.module";
import { AuthModule } from "./auth/auth.module";
import { UsersModule } from "./users/users.module";
import { DocumentsModule } from "./documents/documents.module";
import { PricingModule } from "./pricing/pricing.module";
import { AgentModule } from "./agent/agent.module";
import { OrdersModule } from "./orders/orders.module";

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    DocumentsModule,
    PricingModule,
    AgentModule,
    OrdersModule,
  ],
  controllers: [HealthController],
})
export class AppModule {}
