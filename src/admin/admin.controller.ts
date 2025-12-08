// src/admin/admin.controller.ts
import { Controller, Post, Param, UseGuards, HttpCode, HttpStatus } from '@nestjs/common';
import { AuthenticationGuard } from 'src/auth/jwt-auth/authentication.guard';
import { AdminGuard } from './admin/admin.guard';
import { AdminService } from './admin.service';
import { AuthType } from 'src/auth/auth-type.decorator';

@Controller('admin')
@UseGuards(AuthenticationGuard, AdminGuard) // <-- Apply BOTH guards
@AuthType('jwt') // Admin actions must be performed by a logged-in user
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Post('/keys/:id/revoke')
  @HttpCode(HttpStatus.OK)
  revokeApiKey(@Param('id') keyId: string) {
    return this.adminService.adminRevokeKey(keyId);
  }
}