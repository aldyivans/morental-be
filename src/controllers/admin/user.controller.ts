import { Body, Controller, Delete, Get, HttpException, HttpStatus, Param, Patch, Post, Query, Req, Res, UploadedFile, UseGuards, UseInterceptors } from '@nestjs/common';
import { UserDto } from '../../data/user/user/dto/user.dto';
import { User, UserDocument } from '../../data/user/user/schemas/user.schema';
import { UserService } from '../../services/user/user.service';
import { UpdateUserDto } from '../../data/user/user/dto/update-user.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { AccessAdminTokenGuard } from '../../guards/access-admin-token.guard';
import { Request, Response } from 'express';
import { S3Service } from '../../services/s3.service';
import { AdminService } from '../../services/admin/admin.service';
import { format, isSameDay } from 'date-fns';
import { AddressService } from '../../services/user/address.service';
import { AddressDto } from '../../data/user/address/dto/address.dto';
import { SearchIndexService } from '../../services/admin/search_index.service';
import * as crypto from 'crypto';

@Controller('admin/user')
export class AdminUserController {
  constructor(
    private userService: UserService,
    private readonly s3Service: S3Service,
    private readonly adminService: AdminService,
    private readonly addressService: AddressService,
    private readonly searchIndexService: SearchIndexService
  ) { }

  @UseGuards(AccessAdminTokenGuard)
  @Get('list')
  async getList(
    @Res() res: Response,
    @Query('skip') skip: number,
    @Query('sortBy') sortBy: string,
    @Query('sortOrder') sortOrder: 'asc' | 'desc',
    @Query('limit') limit: number,
    @Query('search') search: string,
    @Query('fromDate') fromDate: string,
    @Query('toDate') toDate: string,
    @Query('country') country: string,
    @Query('totalMod') totalMod: string,
    @Query('isInChat') isInChat: string,
  ): Promise<void> {
    let filter = {};
    if (country) filter['country'] = country;
    const { data, total } = await this.userService.getList({ sortBy, limit, sortOrder, skip, search, fromDate, toDate, totalMod, isInChat, filter });

    const users = data.map((v: UserDocument) => {
      return {
        _id: v._id,
        createdAt: v.createdAt,
        address: v.address,
        birthDate: v.birthDate,
        instagram_username: v.instagram_username,
        city: v.city,
        province: v.province,
        country: v.country,
        email: v.email,
        fullname: v.fullname,
        username: v.username,
        imageUrl: v.imageUrl,
        phoneNumber: v.phoneNumber,
        isBlocked: v.isBlocked,
        totalMod: v.totalMod,
        productCount: v.productCount,
        totalClaim: v.totalClaim,
        isInChat: v.isInChat,
        online: v.online,
        lastOnline: v.lastOnline,
        updatedAt: v.updatedAt,
        isSuspected: v.isSuspected,
      }
    });

    res.status(HttpStatus.OK).json({ data: { users, count: total }, message: 'Users retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Get('count')
  async getCount(
    @Res() res: Response,
    @Query('skip') skip: number,
    @Query('sortBy') sortBy: string,
    @Query('sortOrder') sortOrder: 'asc' | 'desc',
    @Query('limit') limit: number,
    @Query('search') search: string,
    @Query('fromDate') fromDate: string,
    @Query('toDate') toDate: string,
    @Query('country') country: string,
    @Query('totalMod') totalMod: string,
    @Query('isInChat') isInChat: string,
    @Query('announcementId') announcementId: string,
  ): Promise<void> {
    let filter = {};
    if (country) filter['country'] = country;
    if (announcementId) {
      filter['announcementId'] = {
        $nin: announcementId
      };
    }

    const { total } = await this.userService.getCount({ sortBy, limit, sortOrder, skip, search, fromDate, toDate, totalMod, isInChat, filter });

    res.status(HttpStatus.OK).json({ data: { count: total }, message: 'Users retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Get('analytic')
  async getAnalytic(
    @Res() res: Response,
    @Query('skip') skip: number,
    @Query('sortBy') sortBy: string,
    @Query('sortOrder') sortOrder: 'asc' | 'desc',
    @Query('limit') limit: number,
    @Query('search') search: string,
    @Query('fromDate') fromDate: string,
    @Query('toDate') toDate: string,
    @Query('country') country: string,
    @Query('totalMod') totalMod: string,
    @Query('isInChat') isInChat: string,
  ): Promise<void> {
    let filter = {};
    if (country) filter['country'] = country;
    const { data, total } = await this.userService.getList({ sortBy, limit, sortOrder, skip, search, fromDate, toDate, totalMod, isInChat, filter });

    const result = data.reduce((acc, item) => {
      const itemDate = new Date(item.createdAt);

      const existingDate = acc.find((entry) => isSameDay(new Date(entry.createdAt), itemDate));

      if (existingDate) {
        existingDate.totalData++;
      } else {
        acc.push({ createdAt: itemDate, totalData: 1 });
      }

      return acc;
    }, []);

    const userActive = {
      result,
      totalAll: total
    }

    res.status(HttpStatus.OK).json({ data: { userActive }, message: 'Users retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Get(':id/detail')
  async findById(
    @Res() res: Response,
    @Param('id') id: string
  ): Promise<void> {
    const [
      user,
      addresses
    ] = await Promise.all([
      this.userService.findById(id),
      this.addressService.getListById(id)
    ])

    const { password, ...userWithoutPassword } = user.toJSON();

    res.status(HttpStatus.OK).json({ data: { user: userWithoutPassword, address: addresses[0] }, message: 'User retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Patch(':id/update')
  @UseInterceptors(FileInterceptor('imageUrl'))
  async updateUser(
    @Res() res: Response,
    @Req() req: Request,
    @Param('id') id: string,
    @Body() updateUserDto: UpdateUserDto,
    @UploadedFile() file: Express.MulterS3.File
  ): Promise<void> {
    const adminId = req['user']['sub'];

    // ======================
    // FETCH ADMIN, USER, ADDRESS
    // ======================
    const [picAdmin, user, addresses, searchIndex] = await Promise.all([
      this.adminService.findById(adminId),
      this.userService.findById(id),
      this.addressService.getListById(id),
      this.searchIndexService.findOne({ filter: { refId: id } })
    ]);

    // ======================
    // IMAGE HANDLER
    // ======================
    const handleImageUpload = async (): Promise<string> => {
      if (!file) return user.imageUrl;

      const ext = `${crypto.randomUUID()}`.split('.').pop();
      const sanitizedFilename = `${crypto.randomUUID()}.${ext}`;
      const key = `profile/${user.fullname}/${Date.now().toString()}-${sanitizedFilename}`;
      const contentType = file.mimetype;

      // delete old file if exists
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
    // CHECK EMAIL DUPLICATE
    // ======================
    if (updateUserDto?.email && updateUserDto.email !== user.email) {
      const existingEmail = await this.userService.findByEmail(updateUserDto.email);
      if (existingEmail && existingEmail._id.toString() !== user._id.toString()) {
        throw new HttpException('EMAIL_REGISTERED', HttpStatus.CONFLICT);
      }
    }

    // ======================
    // BUILD DYNAMIC HISTORY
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
          (v: string | Date) => format(new Date(v), 'dd MMMM yyyy')
        ],
        city: [user.city, updateUserDto.city],
        province: [user.province, updateUserDto.province],
        subdistrict: [user.subdistrict, updateUserDto.subdistrict],
        zipCode: [user.zipCode, updateUserDto.zipCode],
        country: [user.country, updateUserDto.country],
        address: [user.address, updateUserDto.address],
        isSuspected: [`${user.isSuspected}`, `${updateUserDto.isSuspected}`],
        isBlocked: [`${user.isBlocked}`, `${updateUserDto.isBlocked}`],
        email: [user.email, updateUserDto.email],
        gender: [user.gender, updateUserDto.gender],
        language: [user.language, updateUserDto.language],
        mfaEnabled: [user.mfaEnabled, updateUserDto.mfaEnabled],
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

        if (oldFormatted && newFormatted && oldFormatted !== 'undefined' && newFormatted !== 'undefined') {
          if (oldFormatted !== newFormatted) {
            changes[key] = `${oldFormatted} -> ${newFormatted}`;
          }
        }
      }

      if (Object.keys(changes).length === 0) return null;

      return {
        ...changes,
        updatedAt: new Date().toISOString(),
        pic: picAdmin
      };
    };

    const newHistory = buildHistory();
    const histories = newHistory ? [newHistory, ...user.histories] : user.histories;

    // ======================
    // UPDATE USER
    // ======================
    await this.userService.update(id, {
      ...updateUserDto,
      imageUrl,
      histories
    });

    // ======================
    // UPDATE ADDRESS
    // ======================
    await this.addressService.update(addresses[0]._id, {
      recipientName: updateUserDto.fullname,
      phoneNumber: updateUserDto.phoneNumber,
      fullAddress: updateUserDto.address,
      city: updateUserDto.city,
      province: updateUserDto.province,
      provinceId: updateUserDto.provinceId,
      subdistrict: updateUserDto.subdistrict,
      zipCode: updateUserDto.zipCode,
      note: updateUserDto.note,
      addressLabel: 'Address 1',
      isPrimary: '1',
      owner: user._id
    });

    if (searchIndex) {
      this.searchIndexService.update(searchIndex._id, {
        type: "user",
        title: updateUserDto.fullname,
        subtitle: updateUserDto.email,
        keywords: [updateUserDto.username, updateUserDto.instagram_username, updateUserDto.phoneNumber]
      })
    }

    // ======================
    // RESPONSE
    // ======================
    res.status(HttpStatus.OK).json({
      message: 'User updated successfully'
    });
  }


  @UseGuards(AccessAdminTokenGuard)
  @Patch('/bind-admin')
  async bindAdmin(
    @Res() res: Response,
    @Body() {
      adminId,
      userId
    }: {
      adminId: string,
      userId: string
    }
  ): Promise<void> {
    await this.userService.update(userId, {
      adminId
    });

    res.status(HttpStatus.OK).json({ message: 'User retrieved successfully' });
  }


  @UseGuards(AccessAdminTokenGuard)
  @Patch('/unbind-admin')
  async unbindAdmin(
    @Res() res: Response,
    @Body() {
      userId
    }: {
      userId: string
    }
  ): Promise<void> {
    const response = await this.userService.update(userId, {
      adminId: ""
    });

    res.status(HttpStatus.OK).json({ message: 'User retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Patch("bulk-update")
  async bulkUpdate(
    @Res() res: Response,
    @Body() userDto: UserDto,
  ): Promise<void> {
    const data = await this.userService.getAll();

    const users = await this.userService.bulkUpdate(data, { ...userDto, country: "Indonesia" });

    res.status(HttpStatus.OK).json({ users, message: 'Mods retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Patch("generate-username")
  async generateUsername(
    @Res() res: Response
  ): Promise<void> {
    const users = await this.userService.bulkUpdateUsername();

    res.status(HttpStatus.OK).json({ users, message: 'Mods retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Delete(':id/delete')
  async delete(
    @Param('id') id: string
  ): Promise<any> {
    const profile = await this.userService.findById(id);
    if (profile?.imageUrl) {
      const filename = `profile/${profile.fullname}/${profile.imageUrl.split('/').pop()}`;
      this.s3Service.deleteObject(filename);
    }

    return this.userService.delete(id);
  }
}
