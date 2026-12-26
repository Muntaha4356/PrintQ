import { Module } from "@nestjs/common";
import { DocumentsModule } from "../documents/documents.module";
import { AgentFilesController } from "./agent-files.controller";
import { AgentGateway } from "./agent.gateway";
import { AgentStatusController } from "./agent-status.controller";

@Module({
  imports: [DocumentsModule],
  controllers: [AgentFilesController, AgentStatusController],
  providers: [AgentGateway],
  exports: [AgentGateway],
})
export class AgentModule {}
