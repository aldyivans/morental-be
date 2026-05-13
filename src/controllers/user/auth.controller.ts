import { Body, Controller, Get, HttpException, HttpStatus, Post, Req, Res, UseGuards } from '@nestjs/common';
import { LoginDto } from '../../data/user/user/dto/login.dto';
import { AuthService } from '../../services/user/auth.service';
import { AccessTokenGuard } from '../../guards/access-user-token.guard';
import { AccessAdminTokenGuard } from '../../guards/access-admin-token.guard';
import { UserService } from '../../services/user/user.service';
import { Request, Response } from 'express';
import { AuthEmulateDto } from '../../data/user/user/dto/auth-emulate.dto';

@Controller('auth')
export class AuthController {
  constructor(
    private authService: AuthService,
    private readonly userService: UserService
  ) { }

  @Post('login')
  async login(
    @Body() loginDto: LoginDto,
    @Res() res: Response
  ) {
    const user = await this.authService.login({
      email: loginDto.email,
      password: loginDto.password
    });
    const { deviceId } = loginDto;


    /**
   * 0. Jika MFA email TIDAK aktif → langsung login
   */
    if (!user.user?.mfaEnabled?.email) {
      return res.status(HttpStatus.OK).json({
        message: 'Login successful',
        data: user,
      });
    }

    // 4. Lempar error agar frontend melakukan 2FA / email verification
    throw new HttpException('UNTRUSTED_DEVICE', HttpStatus.UNAUTHORIZED);
  }


  @UseGuards(AccessAdminTokenGuard)
  @Post('login-emulate')
  async loginEmulate(
    @Body() authDto: AuthEmulateDto,
    @Res() res: Response,
  ) {
    const data = await this.authService.loginEmulate(authDto);

    res.cookie('access_token', data.accessToken, {
      httpOnly: true,
      secure: true,
      sameSite: 'lax',
      maxAge: 15 * 60 * 1000, // 15 menit
    });

    res.status(HttpStatus.OK).json({ data });
  }

  @UseGuards(AccessTokenGuard)
  @Get('logout')
  logout(
    @Req() req: Request
  ) {
    const id = req['user']['sub'];
    return this.userService.update(id, {
      refreshToken: null
    });
  }

  @Post('refresh')
  refreshTokens(@Body() { userId, refreshToken }) {
    return this.authService.refreshTokens(userId, refreshToken);
  }
}
