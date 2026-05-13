import * as crypto from "crypto";
import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Patch, Post, Query, Req, Res, UnauthorizedException, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { AdminDto } from '../../data/admin/admin/dto/admin.dto';
import { AdminService } from '../../services/admin/admin.service';
import { AuthService } from '../../services/admin/auth.service';
import { UpdateAdminDto } from '../../data/admin/admin/dto/update-admin.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { AccessAdminTokenGuard } from '../../guards/access-admin-token.guard';
import { OtpDto } from '../../data/admin/admin/dto/otp.dto';
import { Request, Response } from 'express';
import { S3Service } from 'src/services/s3.service';
import { EmailService } from "src/services/user/email.service";
import { RequestOtpDto } from "src/data/user/user/dto/request-otp.dto";
const bcrypt = require('bcryptjs');

@Controller('admin')
export class AdminController {
  constructor(
    private adminService: AdminService,
    private authService: AuthService,
    private readonly s3Service: S3Service,
    private readonly emailService: EmailService,
  ) { }

  @UseGuards(AccessAdminTokenGuard)
  @Get('me')
  async getMe(
    @Req() req: Request,
    @Res() res: Response
  ) {
    const adminId = req['user']['sub'];
    const admin = await this.adminService.findById(adminId);
    const modifiedAdmin = {
      _id: admin?._id,
      email: admin?.email,
      fullname: admin?.fullname,
      role: admin?.role,
      isVerified: admin?.isVerified,
      phoneNumber: admin?.phoneNumber,
      country: admin?.country,
      imageUrl: admin?.imageUrl
    }

    res.status(HttpStatus.OK).json({ data: { admin: modifiedAdmin, adminId: admin?._id }, message: 'Admin retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Get('list')
  async getList(
    @Res() res: Response,
    @Query('skip') skip: number,
    @Query('sortBy') sortBy: string,
    @Query('sortOrder') sortOrder: 'asc' | 'desc',
    @Query('limit') limit: number,
    @Query('role') role: string,
    @Query('email') email: string,
  ): Promise<void> {
    let filter = {};
    if (role) filter['role'] = role;
    if (email) filter['email'] = email;
    const { data, total } = await this.adminService.getList(sortBy, limit, sortOrder, skip, filter);

    res.status(HttpStatus.OK).json({ data: { admins: data, count: total }, message: 'Admins retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Patch(':id/update')
  @UseInterceptors(FileInterceptor('image'))
  async update(
    @Param('id') id: string,
    @Res() res: Response,
    @Body() updateAdminDto: UpdateAdminDto,
    @UploadedFile() file: Express.MulterS3.File
  ): Promise<void> {
    const admin = await this.adminService.findById(id);
    let imageUrl: string;
    let hashedPassword: string;

    if (updateAdminDto.password) {
      const saltRounds = 10;
      const password = updateAdminDto.password;
      const salt = await bcrypt.genSalt(saltRounds);
      hashedPassword = await bcrypt.hash(password, salt);
    } else {
      hashedPassword = admin.password
    }

    if (file) {
      const fileBuffer = file.buffer;
      const ext = file.originalname.split('.').pop();
      const sanitizedFilename = `${crypto.randomUUID()}.${ext}`;
      const key = `admins/${admin.fullname}/${Date.now().toString()}-${sanitizedFilename}`;
      const contentType = file.mimetype;
      if (admin?.imageUrl) {
        const filename = `admins/${admin.fullname}/${admin.imageUrl.split("/").pop()}`;
        this.s3Service.deleteObject(filename);
      }
      const url = await this.s3Service.generatePresignedUrl(key, contentType);
      this.s3Service.uploadFileToS3(url, fileBuffer, contentType);

      imageUrl = url.split('?')[0];
    } else {
      imageUrl = admin.imageUrl;
    }

    const newAdmin = await this.adminService.update(id, {
      ...updateAdminDto,
      password: hashedPassword,
      imageUrl
    });

    res.status(HttpStatus.OK).json({ data: { admin: newAdmin }, message: 'Admin retrieved successfully' });
  }

  @Get(':id/detail')
  async findById(
    @Res() res: Response,
    @Param('id') id: string
  ): Promise<void> {
    const admin = await this.adminService.findById(id)

    res.status(HttpStatus.OK).json({ data: { admin }, message: 'Admin retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post('create')
  @UseInterceptors(FileInterceptor('image'))
  async create(
    @Body() adminDto: AdminDto,
    @UploadedFile() file: Express.Multer.File
  ): Promise<any> {
    const email = adminDto.email.toLowerCase();
    let imageUrl = null;

    if (file) {
      const fileBuffer = file.buffer;
      const ext = file.originalname.split('.').pop();
      const sanitizedFilename = `${crypto.randomUUID()}.${ext}`;
      const key = `admins/${adminDto.fullname}/${Date.now().toString()}-${sanitizedFilename}`;
      const contentType = file.mimetype;
      const url = await this.s3Service.generatePresignedUrl(key, contentType);
      this.s3Service.uploadFileToS3(url, fileBuffer, contentType);
      imageUrl = url.split('?')[0];
    }

    const admin = await this.adminService.findByEmail(email);
    const saltRounds = 10;
    const password = adminDto.password;
    const salt = await bcrypt.genSalt(saltRounds);
    const hashedPassword = await bcrypt.hash(password, salt);

    if (!admin) {
      await this.adminService.create({
        ...adminDto,
        imageUrl,
        email,
        password: hashedPassword
      })

      const loggedIn = await this.authService.login({
        email: email,
        password: adminDto.password
      })

      return loggedIn
    } else {
      throw new HttpException("REGISTERED", HttpStatus.CONFLICT);
    }
  }

  @UseGuards(AccessAdminTokenGuard)
  @Delete(':id/delete')
  async delete(
    @Param('id') id: string
  ): Promise<any> {
    const admin = await this.adminService.findById(id);
    if (admin?.imageUrl) {
      const filename = `admins/${admin.fullname}/${admin.imageUrl.split('/').pop()}`;
      this.s3Service.deleteObject(filename);
    }

    return this.adminService.delete(id);
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post('request-otp')
  async requestOtp(
    @Res() res: Response,
    @Req() req: Request,
    @Body() otpDto: RequestOtpDto
  ): Promise<any> {
    const email = otpDto.email.toLowerCase();
    const adminId = req['user']['sub'];

    const [userByEmail, userById, existingOtp] = await Promise.all([
      this.adminService.findByEmail(email),
      this.adminService.findById(adminId),
      this.adminService.findOTPByEmail(email),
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

    if (userByEmail && userById && userById._id.toString() !== userByEmail._id.toString() && email === userByEmail.email) {
      throw new HttpException('EMAIL_REGISTERED', HttpStatus.CONFLICT);
    }

    const otp = crypto.randomInt(100000, 999999).toString();

    const otpData = await this.adminService.createOTP({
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

  @UseGuards(AccessAdminTokenGuard)
  @Post('verify-otp')
  async verifyOtp(
    @Body() otpDto: OtpDto,
    @Res() res: Response,
  ): Promise<void> {
    const email = otpDto.email.toLowerCase();
    const adminOtp = await this.adminService.findOTPByEmail(email);
    if (adminOtp && otpDto.otp === adminOtp?.otp) {
      await this.adminService.deleteOtp(email);

      res.status(HttpStatus.OK).json({ data: { verification: true } });
    } else {
      throw new UnauthorizedException('Invalid email or OTP');
    }
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post('get-otp')
  async getOtp(
    @Res() res: Response,
    @Query('email') email: string
  ): Promise<void> {
    const emailData = email.toLowerCase();
    const data = await this.adminService.findOTPByEmail(emailData);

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
