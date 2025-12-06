import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { UsersModule } from 'src/users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { KeysModule } from 'src/keys/keys.module';
import { AuthenticationGuard } from './jwt-auth/authentication.guard';

@Module({
  imports: [
    UsersModule,
    KeysModule, 
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => {
        const secret = configService.get<string>('JWT_SECRET');
        const expiresIn = configService.get<string>('JWT_EXPIRATION_TIME');

        if (!secret || !expiresIn) {
          throw new Error(
            'JWT secret or expiration time not found in environment variables.',
          );
        }

        return {
          secret: secret,
          signOptions: {
            expiresIn: parseInt(expiresIn, 10),
          },
        };
      },
    }),
  ],
  providers: [AuthService, AuthenticationGuard],
  controllers: [AuthController],
  exports: [JwtModule, AuthenticationGuard],
})
export class AuthModule {}