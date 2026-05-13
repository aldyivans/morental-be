import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Patch,
  Post,
  Query,
  Req,
  Res,
  UnauthorizedException,
  UploadedFile,
  UseGuards,
  UseInterceptors
} from '@nestjs/common';
import { UserService } from '../../services/user/user.service';
import { AuthService } from '../../services/user/auth.service';
import { UpdateUserDto } from '../../data/user/user/dto/update-user.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { AccessTokenGuard } from '../../guards/access-user-token.guard';
import { EmailService } from '../../services/user/email.service';
import { OtpDto } from '../../data/user/user/dto/otp.dto';
import { Request, Response } from 'express';
import { S3Service } from '../../services/s3.service';
import { AddressService } from '../../services/user/address.service';
import { format } from 'date-fns';
import { convertPhoneNumber } from '../../utils/helper/convertPhoneNumber';
import { NotificationSettingsDto } from '../../data/user/user/dto/notification-settings.dto';
import { NotificationService } from '../../services/user/notification.service';
import { NotificationAdminService } from '../../services/admin/notification.service';
import { SearchIndexService } from 'src/services/admin/search_index.service';
import * as crypto from 'crypto';
import { ForgotPasswordDto } from 'src/data/user/user/dto/forgotPassword.dto';
import { RequestOtpDto } from 'src/data/user/user/dto/request-otp.dto';
import { RegisterDto } from 'src/data/user/user/dto/register.dto';
import { AnalyticService } from 'src/services/user/analytic.service';

const bcrypt = require('bcryptjs');

@Controller('user')
export class UserController {
  constructor(
    private userService: UserService,
    private authService: AuthService,
    private readonly addressService: AddressService,
    private readonly emailService: EmailService,
    private readonly s3Service: S3Service,
    private readonly notificationService: NotificationService,
    private readonly notificationAdminService: NotificationAdminService,
    private readonly searchIndexService: SearchIndexService,
    private readonly analyticService: AnalyticService
  ) { }

  @UseGuards(AccessTokenGuard)
  @Get('me')
  async getMe(
    @Req() req: Request,
    @Res() res: Response
  ) {
    const userId = req['user']['sub'];
    const [
      user,
      addresses
    ] = await Promise.all([
      this.userService.findById(userId),
      this.addressService.getListById(userId)
    ])
    const unfinishedProfile = !Boolean(user?.province && user?.city && user?.provinceId)

    const { password, ...userWithoutPassword } = user.toJSON();

    res.status(HttpStatus.OK).json({ data: { user: userWithoutPassword, address: addresses[0], unfinishedProfile }, message: 'User retrieved successfully' });
  }

  @UseGuards(AccessTokenGuard)
  @Patch('update')
  @UseInterceptors(FileInterceptor('imageUrl'))
  async updateUser(
    @Res() res: Response,
    @Req() req: Request,
    @Body() updateUserDto: UpdateUserDto,
    @UploadedFile() file: Express.MulterS3.File
  ): Promise<void> {
    const userId = req['user']['sub'];

    // ======================
    // FETCH USER & ADDRESS
    // ======================
    const [user, addresses] = await Promise.all([
      this.userService.findById(userId),
      this.addressService.getListById(userId)
    ]);

    const unfinishedProfile = !(user?.province && user?.city && user?.provinceId);

    // ======================
    // IMAGE UPLOAD HANDLER
    // ======================
    const handleImageUpload = async (): Promise<string> => {
      if (!file) return user.imageUrl;

      const ext = file.originalname.split('.').pop();
      const sanitizedFilename = `${crypto.randomUUID()}.${ext}`;
      const key = `profile/${user.fullname}/${Date.now().toString()}-${sanitizedFilename}`;
      const contentType = file.mimetype;

      // delete old image
      if (user?.imageUrl) {
        const oldFile = user.imageUrl.split('/').pop();
        this.s3Service.deleteObject(`profile/${user.fullname}/${oldFile}`);
      }

      const presignedUrl = await this.s3Service.generatePresignedUrl(key, contentType);
      await this.s3Service.uploadFileToS3(presignedUrl, file.buffer, contentType);

      return presignedUrl.split('?')[0];
    };

    const imageUrl = await handleImageUpload();

    // ======================
    // DYNAMIC HISTORY BUILDER
    // hanya memasukkan field yang berubah
    // ======================
    const buildHistory = () => {
      const changes: Record<string, any> = {};

      const fieldsToCheck = {
        imageUrl: [user.imageUrl, imageUrl],
        fullname: [user.fullname, updateUserDto.fullname],
        username: [user.username, updateUserDto.username],
        instagram_username: [user.instagram_username, updateUserDto.instagram_username],
        phoneNumber: [user.phoneNumber, updateUserDto.phoneNumber],
        birthDate: [
          user.birthDate,
          updateUserDto.birthDate,
          (val: string | Date) => format(new Date(val), 'dd MMMM yyyy')
        ],
        city: [user.city, updateUserDto.city],
        zipCode: [user.zipCode, updateUserDto.zipCode],
        province: [user.province, updateUserDto.province],
        country: [user.country, updateUserDto.country],
        address: [user.address, updateUserDto.address]
      };

      for (const key in fieldsToCheck) {
        const [oldVal, newVal, formatter] = fieldsToCheck[key];

        if (
          oldVal === undefined &&
          (newVal === '' || newVal === undefined || newVal === null)
        ) {
          continue;
        }

        const oldFormatted = formatter && oldVal != null ? formatter(oldVal) : oldVal;
        const newFormatted = formatter && newVal != null ? formatter(newVal) : newVal;

        if (oldFormatted !== newFormatted) {
          changes[key] = `${oldFormatted} -> ${newFormatted}`;
        }
      }

      if (Object.keys(changes).length === 0) return null;

      return {
        ...changes,
        updatedAt: new Date().toISOString()
      };
    };

    const newHistory = buildHistory();
    const histories = newHistory ? [newHistory, ...user.histories] : user.histories;

    // ======================
    // UPDATE USER
    // ======================
    const newUser = await this.userService.update(userId, {
      ...updateUserDto,
      imageUrl,
      histories
    });

    // ======================
    // UPDATE ADDRESS
    // ======================
    const address = await this.addressService.update(addresses[0]._id, {
      recipientName: updateUserDto.fullname,
      phoneNumber: updateUserDto.phoneNumber,
      fullAddress: updateUserDto.address,
      city: updateUserDto.city,
      province: updateUserDto.province,
      provinceId: updateUserDto.provinceId,
      zipCode: updateUserDto.zipCode,
      subdistrict: updateUserDto.subdistrict,
      note: updateUserDto.note,
      addressLabel: 'Address 1',
      isPrimary: '1',
      owner: user._id
    });

    this.searchIndexService.updateByRefId(userId, {
      title: updateUserDto.fullname,
      keywords: [
        updateUserDto.username,
        updateUserDto.phoneNumber,
        updateUserDto.instagram_username
      ]
    })

    // ======================
    // RESPONSE
    // ======================
    res.status(HttpStatus.OK).json({
      data: { user: newUser, address, unfinishedProfile },
      message: 'User retrieved successfully'
    });
  }



  @UseGuards(AccessTokenGuard)
  @Patch('update-mfa')
  async updateMFA(
    @Res() res: Response,
    @Req() req: Request,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<void> {
    const userId = req['user']['sub'];

    const newUser = await this.userService.update(userId, {
      mfaEnabled: updateUserDto.mfaEnabled
    });

    res.status(HttpStatus.OK).json({ data: { user: newUser }, message: 'User retrieved successfully' });
  }

  @UseGuards(AccessTokenGuard)
  @Patch('update-last-online')
  async updateLastOnline(
    @Res() res: Response,
    @Req() req: Request,
    @Body() updateUserDto: UpdateUserDto,
  ): Promise<void> {
    const userId = req['user']['sub'];

    const newUser = await this.userService.update(userId, {
      ...updateUserDto,
      lastOnline: new Date().toISOString()
    });

    res.status(HttpStatus.OK).json({ data: { user: newUser }, message: 'User retrieved successfully' });
  }

  @UseGuards(AccessTokenGuard)
  @Patch('update-email')
  async updateEmail(
    @Res() res: Response,
    @Req() req: Request,
    @Body() payload: {
      email: string;
      note: string;
    },
  ): Promise<void> {
    const {
      note,
      email
    } = payload;
    const emailLower = email.toLowerCase();
    const userId = req['user']['sub'];
    const [
      user
    ] = await Promise.all([
      this.userService.findById(userId)
    ])

    const newUser = await this.userService.update(userId, {
      email: emailLower,
      histories: [
        {
          email: user.email === emailLower ? '-' : `${user.email} -> ${emailLower}`,
          note,
          updatedAt: new Date().toISOString()
        },
        ...user.histories
      ]
    });

    this.searchIndexService.updateByRefId(userId, {
      subtitle: emailLower
    })

    const notificationAdmin = {
      title: "CHANGE_EMAIL",
      message: `Email Berhasil Diperbarui`,
      isRead: "0",
      recipientRole: "ADMIN",
      country: user.country,
      claimId: newUser._id
    }
    const notification = {
      title: "CHANGE_EMAIL",
      message: `Email Berhasil Diperbarui`,
      isRead: "0",
      recipient: user,
      claimId: newUser._id
    }
    this.notificationService.createNotification(notification)
    this.notificationAdminService.createNotification(notificationAdmin)

    res.status(HttpStatus.OK).json({ data: { user: newUser }, message: 'User retrieved successfully' });
  }

  @UseGuards(AccessTokenGuard)
  @Patch('/update-notification-settings')
  async updateUserNotificationSettings(
    @Res() res: Response,
    @Req() req: Request,
    @Body() notificationSettingsDto: NotificationSettingsDto
  ): Promise<void> {
    const userId = req['user']['sub'];

    await this.userService.updateNotificationSettings(userId, notificationSettingsDto);

    res.status(HttpStatus.OK).json({ message: 'User retrieved successfully' });
  }

  @UseGuards(AccessTokenGuard)
  @Patch('/update-language')
  async updateLanguage(
    @Res() res: Response,
    @Req() req: Request,
    @Body() updateUserDto: UpdateUserDto
  ): Promise<void> {
    const userId = req['user']['sub'];

    await this.userService.update(userId, {
      ...updateUserDto,
      language: updateUserDto.language
    });

    res.status(HttpStatus.OK).json({ message: 'User retrieved successfully' });
  }

  @Post('register')
  async create(
    @Body() userDto: RegisterDto,
    @Res() res: Response
  ): Promise<any> {
    try {
      const email = userDto.email.toLowerCase();
      const phoneNumber = convertPhoneNumber(userDto.phoneNumber);
      const userEmail = await this.userService.findOne({ email });
      const userPhone = await this.userService.findOne({ phoneNumber });
      const saltRounds = 10;
      const password = userDto.password;
      const salt = await bcrypt.genSalt(saltRounds);
      const hashedPassword = await bcrypt.hash(password, salt);

      if (!userEmail && !userPhone) {
        const newUser = await this.userService.create({
          ...userDto,
          imageUrl: null,
          email,
          phoneNumber,
          password: hashedPassword
        })

        const loggedIn = await this.authService.login({
          email: email,
          password: userDto.password
        })

        const address = await this.addressService.createAddress({
          recipientName: userDto.fullname,
          phoneNumber,
          fullAddress: userDto.address,
          city: userDto.city,
          province: userDto.province,
          provinceId: userDto.provinceId,
          zipCode: userDto.zipCode,
          subdistrict: userDto.subdistrict,
          note: userDto.address,
          addressLabel: "Address 1",
          isPrimary: "1",
          owner: newUser._id
        })

        this.searchIndexService.create({
          title: userDto.fullname,
          subtitle: userDto.email,
          keywords: [
            userDto.username,
            phoneNumber,
            userDto.instagram_username
          ],
          refId: newUser._id,
          type: "user",
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString()
        })

        this.analyticService.create({
          type: "USER",
          action: "REGISTERED",
          refId: newUser._id,
          country: userDto.country
        })

        res.status(HttpStatus.OK).json({ data: { ...loggedIn, address }, message: 'User retrieved successfully' });
      } else {
        if (phoneNumber === userPhone.phoneNumber) {
          throw new HttpException("PHONE_REGISTERED", HttpStatus.CONFLICT);
        }
        if (email === userEmail.email) {
          throw new HttpException("EMAIL_REGISTERED", HttpStatus.CONFLICT);
        }
      }
    } catch (error) {
      throw new HttpException(error.message, error.status);
    }
  }

  @Post('request-otp')
  async requestOtp(
    @Res() res: Response,
    @Body() otpDto: RequestOtpDto
  ): Promise<any> {
    const email = otpDto.email.toLowerCase();
    const phone = convertPhoneNumber(otpDto.phoneNumber);

    const [userByEmail, userByPhone, existingOtp] = await Promise.all([
      this.userService.findByEmail(email),
      this.userService.findByPhoneNumber(phone),
      this.userService.findOTPByEmail(email),
    ]);

    const { country, fullname } = otpDto;

    // If OTP already exists
    if (existingOtp) {
      return res.status(HttpStatus.OK).json({
        data: {
          otp: {
            createdAt: existingOtp.createdAt,
            email: existingOtp.email,
          },
        },
        message: 'berhasil terkirim',
      });
    }

    // If user does NOT exist (email + phone both not registered)
    if (!userByEmail && !userByPhone) {
      const otp = crypto.randomInt(100000, 999999).toString();

      console.log(otp)

      const otpData = await this.userService.createOTP({
        ...otpDto,
        email,
        otp,
      });

      await this.emailService.sendOtp({ ...otpDto, otp }, fullname, country);

      return res.status(HttpStatus.OK).json({
        data: {
          otp: {
            createdAt: otpData.createdAt,
            email: otpData.email,
          },
        },
        message: 'berhasil terkirim',
      });
    }

    // If registered → throw specific errors
    if (userByPhone) {
      throw new HttpException('PHONE_REGISTERED', HttpStatus.CONFLICT);
    }

    if (userByEmail) {
      throw new HttpException('EMAIL_REGISTERED', HttpStatus.CONFLICT);
    }
  }

  @Post('forgot-password')
  async requestResetPassword(
    @Res() res: Response,
    @Body() forgotPasswordDto: ForgotPasswordDto
  ): Promise<any> {
    try {
      const bodyEmail = forgotPasswordDto.email.toLowerCase();
      const user = await this.userService.findByEmail(bodyEmail);

      if (user) {
        // generate Token cryptographically secure
        const token = crypto.randomInt(100000, 999999).toString();
        const saltRounds = 10;
        const salt = await bcrypt.genSalt(saltRounds);
        const hashedToken = await bcrypt.hash(token, salt);

        const resetPassword = await this.userService.findResetPasswordToken({ email: bodyEmail });

        if (!resetPassword) {
          this.emailService.sendResetPassword({
            email: bodyEmail,
            token: hashedToken
          }, user.fullname);

          // save Token to database
          await this.userService.createResetPasswordToken({ email: bodyEmail, token: hashedToken });

          await this.userService.update(user._id, {
            histories: [
              {
                note: "FORGOT_PASSWORD",
                updatedAt: new Date().toISOString()
              },
              ...user.histories
            ]
          });
        }
        res.status(HttpStatus.OK).json({ message: 'berhasil terkirim' });
      } else {
        throw new HttpException("USER_NOT_FOUND", HttpStatus.UNAUTHORIZED);
      }
    } catch (err) {
      console.log(err);
      throw new HttpException("USER_NOT_FOUND", HttpStatus.UNAUTHORIZED);
    }
  }

  @Patch('reset-password')
  async resetPassword(
    @Res() res: Response,
    @Body() body: { email: string, token: string, newPassword: string }
  ): Promise<any> {
    const resetPassword = await this.userService.findResetPasswordToken({ email: body.email, token: body.token });

    if (resetPassword) {
      const user = await this.userService.findByEmail(resetPassword.email);
      const userId = user._id;
      const bodyEmail = body.email.toLowerCase();

      if (bodyEmail === resetPassword.email) {
        const saltRounds = 10;
        const password = body.newPassword;
        const salt = await bcrypt.genSalt(saltRounds);
        const hashedPassword = await bcrypt.hash(password, salt);

        const response = await this.userService.updatePassword(userId, hashedPassword);

        if (response) {
          await this.userService.deleteResetPassword(bodyEmail);

          await this.userService.update(user._id, {
            histories: [
              {
                note: "NEW_PASSWORD",
                updatedAt: new Date().toISOString()
              },
              ...user.histories
            ]
          });

          res.status(HttpStatus.OK).json({ message: 'Kata Sandi telah berhasil diubah' });
        }
      } else {
        throw new HttpException("Token kadaluarsa", HttpStatus.CONFLICT);
      }
    } else {
      throw new HttpException("Token kadaluarsa", HttpStatus.CONFLICT);
    }
  }

  @Post('verify-otp')
  async verifyOtp(
    @Body() otpDto: OtpDto,
    @Res() res: Response,
  ): Promise<void> {
    const email = otpDto.email.toLowerCase();
    const data = await this.userService.findOTPByEmail(email);
    if (data && otpDto.otp === data?.otp) {
      await this.userService.deleteOtp(email);

      res.status(HttpStatus.OK).json({ data: { verification: true } });
    } else {
      throw new UnauthorizedException('Invalid email or OTP');
    }
  }

  @Post('get-otp')
  async getOtp(
    @Res() res: Response,
    @Query('email') email: string
  ): Promise<void> {
    const emailData = email.toLowerCase();
    const data = await this.userService.findOTPByEmail(emailData);

    res.status(HttpStatus.OK).json({
      data: {
        otp: {
          createdAt: data?.createdAt ?? "",
          email: data?.email ?? ""
        }
      }
    });
  }
}
