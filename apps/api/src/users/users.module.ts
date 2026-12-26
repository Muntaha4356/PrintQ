import { Module } from "@nestjs/common";
import { UsersController, VendorProfileController } from "./users.controller";

@Module({
  controllers: [UsersController, VendorProfileController],
})
export class UsersModule {}
