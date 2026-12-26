import { Body, Controller, Get, Post, Req, UseGuards } from "@nestjs/common";
import { AuthService, type LoginBody, type RegisterBody } from "./auth.service";
import { JwtAuthGuard, type AuthenticatedRequest } from "./jwt-auth.guard";

@Controller("auth")
export class AuthController {
  constructor(private readonly auth: AuthService) {}

  @Post("register")
  register(@Body() body: RegisterBody) {
    return this.auth.register(body ?? {});
  }

  @Post("login")
  login(@Body() body: LoginBody) {
    return this.auth.login(body ?? {});
  }

  @Get("me")
  @UseGuards(JwtAuthGuard)
  me(@Req() request: AuthenticatedRequest) {
    return this.auth.me(request.user!.sub);
  }

  @Post("logout")
  @UseGuards(JwtAuthGuard)
  async logout(@Req() request: AuthenticatedRequest) {
    await this.auth.logout(request.user!);
    return { revoked: true };
  }
}
