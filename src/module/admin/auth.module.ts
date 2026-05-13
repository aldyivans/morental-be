import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtService } from '@nestjs/jwt';
import { AdminModule } from './admin.module';
import { AuthService } from '../../services/admin/auth.service';
import { RefreshTokenStrategy } from '../../strategies/admin/refreshToken.strategy';
import { AuthController } from '../../controllers/admin/auth.controller';
import { SessionSerializer } from '../../utils/admin/session.serializer';
import { AccessTokenStrategy } from 'src/strategies/admin/accessToken.strategy';

@Module({
  imports: [
    AdminModule,
    PassportModule
  ],
  controllers: [
    AuthController
  ],
  providers: [
    AuthService,
    JwtService,
    AccessTokenStrategy,
    RefreshTokenStrategy,
    SessionSerializer
  ],
  exports: [AuthService],
})
export class AuthAdminModule { }
