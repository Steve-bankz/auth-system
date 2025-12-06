import { Controller, Post, UseGuards, Request, Body } from '@nestjs/common';
import { AuthenticationGuard } from 'src/auth/jwt-auth/authentication.guard';
import { KeysService } from './keys.service';

class CreateKeyDto {
  expiresInDays?: number;
}

@Controller('keys')
export class KeysController {
  constructor(private keysService: KeysService) {}

  @UseGuards(AuthenticationGuard)
  @Post('/create')
  async createApiKey(@Request() req, @Body() body: CreateKeyDto) {
    return this.keysService.create(req.user, body.expiresInDays);
  }
}