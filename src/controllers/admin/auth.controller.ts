import { Body, Controller, Get, HttpException, HttpStatus, Post, Req, Res, UseGuards } from '@nestjs/common';
import { AuthService } from 'src/services/admin/auth.service';
import { AccessAdminTokenGuard } from 'src/guards/access-admin-token.guard';
import { Request, Response } from 'express';
import { LoginDto } from 'src/data/user/user/dto/login.dto';

@Controller('admin')
export class AuthController {
  constructor(
    private authService: AuthService
  ) { }

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res() res: Response
  ) {
    const admin = await this.authService.login({
      email: loginDto.email,
      password: loginDto.password
    });
    const { deviceId } = loginDto;

    /**
   * 0. Jika MFA email TIDAK aktif → langsung login
   */
    if (!admin.admin?.mfaEnabled?.email) {
      return res.status(HttpStatus.OK).json({
        message: 'Login successful',
        data: admin,
      });
    }

    // 4. Lempar error agar frontend melakukan 2FA / email verification
    throw new HttpException('UNTRUSTED_DEVICE', HttpStatus.UNAUTHORIZED);
  }

  @UseGuards(AccessAdminTokenGuard)
  @Get('logout')
  logout(@Req() req: Request) {
    this.authService.logout(req['user']['sub']);
  }

  @Post('refresh')
  refreshTokens(@Body() { adminId, refreshToken }) {

    return this.authService.refreshTokens(adminId, refreshToken);
  }
}
