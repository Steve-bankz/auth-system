import { Controller, Post, UseGuards, Request, Body, HttpCode, HttpStatus, Param, NotFoundException } from '@nestjs/common';
import { AuthenticationGuard } from 'src/auth/jwt-auth/authentication.guard';
import { KeysService } from './keys.service';
import { AuthType } from 'src/auth/auth-type.decorator';

class CreateKeyDto {
  expiresInDays?: number;
}

@Controller('keys')
@UseGuards(AuthenticationGuard)
export class KeysController {
  constructor(private keysService: KeysService) {}

  @Post('/create')
  @AuthType('jwt')
  async createApiKey(@Request() req, @Body() body: CreateKeyDto) {
    return this.keysService.create(req.user, body.expiresInDays);
  }
  
  @Post('/:id/revoke')
  @HttpCode(HttpStatus.OK)
  @AuthType('jwt')
  async revokeApiKey(@Request() req, @Param('id') keyId: string) {
    // req.user.sub contains the user's ID from the JWT
    return this.keysService.revoke(keyId, req.user.sub);
  }
}