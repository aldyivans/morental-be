import { ForbiddenException, HttpException, HttpStatus, Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { AuthDto } from '../../data/user/user/dto/auth.dto';
import { UserService } from './user.service';
import { AuthEmulateDto } from 'src/data/user/user/dto/auth-emulate.dto';
const bcrypt = require('bcryptjs');

@Injectable()
export class AuthService {
  constructor(
    private userService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
  ) { }

  async validateUser(email: string, password: string): Promise<any> {
    const modifiedEmail = email.toLowerCase();
    const user = await this.userService.findByEmail(modifiedEmail);

    if (user) {
      if (await bcrypt.compare(password, user.password)) {
        return user;
      } else {
        throw new HttpException("WRONG_PASSWORD", HttpStatus.UNAUTHORIZED)
      }
    } else {
      throw new HttpException("USER_NOT_FOUND", HttpStatus.UNAUTHORIZED)
    }
  }

  async login(data: AuthDto) {
    const email = data.email.toLowerCase();
    const user = await this.userService.findByEmail(email);
    if (user) {
      const unfinishedProfile = !Boolean(user?.province && user?.city && user?.provinceId)

      if (!user?.isBlocked) {
        const passwordMatches = await bcrypt.compare(data.password, user.password);
        if (passwordMatches) {
          const tokens = await this.getTokens(user._id, email);
          await this.updateRefreshToken(user._id, tokens.refreshToken, true);
          const { password, ...userWithoutPassword } = user.toJSON();
          return {
            ...tokens,
            userId: user._id,
            user: userWithoutPassword,
            unfinishedProfile
          };
        } else {
          throw new HttpException("WRONG_PASSWORD", HttpStatus.UNAUTHORIZED)
        }
      } else {
        throw new HttpException("BLOCKED", HttpStatus.UNAUTHORIZED)
      }
    } else {
      throw new HttpException("USER_NOT_FOUND", HttpStatus.UNAUTHORIZED)
    }

    throw new HttpException("INVALID_CREDENTIALS", HttpStatus.UNAUTHORIZED);
  }

  async loginEmulate(data: AuthEmulateDto) {
    const user = await this.userService.findById(data.uid);
    if (user) {
      const unfinishedProfile = !Boolean(user?.province && user?.city && user?.provinceId)
      if (!user?.isBlocked) {
        await this.updateRefreshToken(user._id, data.refreshToken);
        const { password, ...userWithoutPassword } = user.toJSON();
        return {
          accessToken: data.accessToken,
          refreshToken: data.refreshToken,
          userId: user._id,
          user: userWithoutPassword,
          unfinishedProfile
        };
      } else {
        throw new HttpException("BLOCKED", HttpStatus.UNAUTHORIZED)
      }
    } else {
      throw new HttpException("USER_NOT_FOUND", HttpStatus.UNAUTHORIZED)
    }
  }

  async updateRefreshToken(userId: string, refreshToken: string, isSetLastLogin?: boolean) {
    const user = await this.userService.findById(userId);
    const saltRounds = 10;
    const salt = await bcrypt.genSalt(saltRounds);
    const hashedRefreshToken = await bcrypt.hash(refreshToken, salt);
    await this.userService.update(userId, {
      ...user.toJSON(),
      refreshToken: hashedRefreshToken,
      lastLogin: isSetLastLogin ? new Date().toISOString() : user.lastLogin
    });
  }

  async refreshTokens(userId: string, refreshToken: string) {
    const user = await this.userService.findById(userId);
    if (!user || !user.refreshToken) throw new ForbiddenException('Access Denied');
    const refreshTokenMatches = await bcrypt.compare(refreshToken, user.refreshToken);
    if (!refreshTokenMatches) throw new ForbiddenException('Access Denied');
    const tokens = await this.getTokens(user._id, user.email);
    await this.updateRefreshToken(user._id, tokens.refreshToken);
    return {
      ...tokens,
      userId: user._id
    };
  }

  async getTokens(userId: string, email: string) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        {
          sub: userId,
          username: email,
          role: 'user'
        },
        {
          secret: this.configService.get<string>('JWT_ACCESS_USER_SECRET'),
          expiresIn: '15m',
        },
      ),
      this.jwtService.signAsync(
        {
          sub: userId,
          username: email,
          role: 'user'
        },
        {
          secret: this.configService.get<string>('JWT_REFRESH_USER_SECRET'),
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
