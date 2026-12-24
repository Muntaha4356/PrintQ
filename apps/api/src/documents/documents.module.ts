import { Module } from "@nestjs/common";
import { DocumentsController } from "./documents.controller";
import { DocumentsService } from "./documents.service";
import { LocalStorageService } from "./storage/local-storage.service";

@Module({
  controllers: [DocumentsController],
  providers: [DocumentsService, LocalStorageService],
  exports: [DocumentsService, LocalStorageService],
})
export class DocumentsModule {}
