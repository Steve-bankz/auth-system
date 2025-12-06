import {
  Injectable,
  CanActivate,
  ExecutionContext,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';
import { Reflector } from '@nestjs/core';
import { KeysService } from 'src/keys/keys.service';
import { AUTH_TYPE_KEY } from '../auth-type.decorator';

@Injectable()
export class AuthenticationGuard implements CanActivate {
  constructor(
    private jwtService: JwtService,
    private configService: ConfigService,
    private keysService: KeysService,
    private reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const requiredAuthTypes =
      this.reflector.getAllAndOverride<string[]>(AUTH_TYPE_KEY, [
        context.getHandler(),
        context.getClass(),
      ]) || [];

    const request = context.switchToHttp().getRequest();

    const token = this.extractTokenFromHeader(request);
    if (token) {
      try {
        const payload = await this.jwtService.verifyAsync(token, {
          secret: this.configService.get<string>('JWT_SECRET'),
        });
        request['user'] = payload;
        request['authType'] = 'jwt';
      } catch {

      }
    }

    if (!request.authType) {
      const apiKey = this.extractApiKeyFromHeader(request);
      if (apiKey) {
        const userFromApiKey = await this.keysService.validateApiKey(apiKey);
        if (userFromApiKey) {
          request['user'] = userFromApiKey;
          request['authType'] = 'apiKey';
        }
      }
    }

    if (request.authType) {
      if (
        requiredAuthTypes.length === 0 ||
        requiredAuthTypes.includes(request.authType)
      ) {
        return true;
      }
    }
    
    throw new UnauthorizedException(
      'Authentication failed or invalid auth type for this route',
    );
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }

  private extractApiKeyFromHeader(request: Request): string | undefined {
    return request.headers['x-api-key'] as string | undefined;
  }
}