import { Controller, Get, UseGuards, Request } from '@nestjs/common';
import { AuthenticationGuard } from 'src/auth/jwt-auth/authentication.guard';
import { AuthType } from 'src/auth/auth-type.decorator';

@Controller('protected-routes')
@UseGuards(AuthenticationGuard) 
export class ProtectedRoutesController {
  @Get('any')
  getAnyData(@Request() req) {
    return {
      message: 'This data is accessible by both users and services.',
      user: req.user,
      authType: req.authType,
    };
  }

  @Get('user-only')
  @AuthType('jwt')
  getUserData(@Request() req) {
    return {
      message: 'This data is for users only.',
      user: req.user,
    };
  }

  @Get('service-only')
  @AuthType('apiKey')
  getServiceData(@Request() req) {
    return {
      message: 'This data is for services only.',
      serviceAccount: req.user.email, 
    };
  }
}