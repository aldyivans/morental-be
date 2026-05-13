import { ForbiddenException, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthDto } from '../../data/admin/admin/dto/auth.dto';
import { AdminService } from './admin.service';
const bcrypt = require('bcryptjs');

@Injectable()
export class AuthService {
  constructor(
    private adminService: AdminService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) { }

  async validateAdmin(email: string, password: string): Promise<any> {
    const modifiedEmail = email.toLowerCase();
    const admin = await this.adminService.findByEmail(modifiedEmail);

    if (admin) {
      if (await bcrypt.compare(password, admin.password)) {
        return admin;
      } else {
        throw new HttpException("WRONG_PASSWORD", HttpStatus.UNAUTHORIZED)
      }
    } else {
      throw new HttpException("ADMIN_NOT_FOUND", HttpStatus.UNAUTHORIZED)
    }
  }

  async login(data: AuthDto) {
    const email = data.email.toLowerCase();
    const admin = await this.adminService.findByEmail(email);

    if (admin) {
      const passwordMatches = await bcrypt.compare(data.password, admin.password);
      if (passwordMatches) {
        const tokens = await this.getTokens(admin._id, admin.email);
        await this.updateRefreshToken(admin._id, tokens.refreshToken);

        return {
          ...tokens,
          adminId: admin._id,
          admin: {
            email: admin.email,
            fullname: admin.fullname,
            phoneNumber: admin.phoneNumber,
            country: admin?.country,
            role: admin.role,
            imageUrl: admin.imageUrl,
            mfaEnabled: admin.mfaEnabled,
          }
        };
      }
    }

    throw new HttpException("Email atau kata sandi tidak valid!", HttpStatus.UNAUTHORIZED);
  }

  async logout(adminId: string) {
    return this.adminService.update(adminId, {
      refreshToken: null
    });
  }

  async updateRefreshToken(adminId: string, refreshToken: string) {
    const saltRounds = 10;
    const salt = await bcrypt.genSalt(saltRounds);
    const hashedRefreshToken = await bcrypt.hash(refreshToken, salt);
    await this.adminService.update(adminId, {
      refreshToken: hashedRefreshToken
    });
  }

  async refreshTokens(adminId: string, refreshToken: string) {
    const admin = await this.adminService.findById(adminId);
    if (!admin || !admin.refreshToken) throw new ForbiddenException('Access Denied');
    const refreshTokenMatches = await bcrypt.compare(refreshToken, admin.refreshToken);
    if (!refreshTokenMatches) throw new ForbiddenException('Access Denied');
    const tokens = await this.getTokens(admin._id, admin.email);
    await this.updateRefreshToken(admin._id, tokens.refreshToken);
    return {
      ...tokens,
      adminId: admin._id
    };
  }

  async getTokens(adminId: string, email: string) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        {
          sub: adminId,
          username: email,
          role: 'admin'
        },
        {
          secret: this.configService.get<string>('JWT_ACCESS_ADMIN_SECRET'),
          expiresIn: '15m',
        },
      ),
      this.jwtService.signAsync(
        {
          sub: adminId,
          username: email,
          role: 'admin'
        },
        {
          secret: this.configService.get<string>('JWT_REFRESH_ADMIN_SECRET'),
          expiresIn: '7d',
        },
      ),
    ]);

    return {
      accessToken,
      refreshToken,
    };
  }
}
