import { Module } from "@nestjs/common";
import { DocumentsModule } from "../documents/documents.module";
import { AgentFilesController } from "./agent-files.controller";
import { AgentGateway } from "./agent.gateway";

@Module({
  imports: [DocumentsModule],
  controllers: [AgentFilesController],
  providers: [AgentGateway],
  exports: [AgentGateway],
})
export class AgentModule {}
