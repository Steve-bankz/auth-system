// src/admin/admin.guard.ts
import { CanActivate, ExecutionContext, Injectable, ForbiddenException } from '@nestjs/common';
import { UsersService } from 'src/users/users.service';

@Injectable()
export class AdminGuard implements CanActivate {
  constructor(private usersService: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const userPayload = request.user; // Attached by AuthenticationGuard

    if (!userPayload) {
      return false; // This should technically not be hit if AuthGuard runs first
    }

    const user = await this.usersService.findById(userPayload.sub);

    if (!user || !user.isAdmin) {
      throw new ForbiddenException('You do not have administrative privileges.');
    }

    return true;
  }
}
