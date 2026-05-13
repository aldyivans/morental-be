import * as crypto from "crypto";
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  Res,
  UploadedFile,
  UploadedFiles,
  UseGuards,
  UseInterceptors
} from '@nestjs/common';
import { AnnouncementService } from '../../services/user/announcement.service';
import { FileInterceptor, FilesInterceptor } from '@nestjs/platform-express';
import { AccessAdminTokenGuard } from '../../guards/access-admin-token.guard';
import { S3Service } from '../../services/s3.service';
import { Response } from 'express';
import { NotificationService } from '../../services/user/notification.service';
import { UserService } from '../../services/user/user.service';
import { CreateAnnouncementDto } from "src/data/user/announcement/dto/create-announcement.dto";
import { UpdateAnnouncementDto } from "src/data/user/announcement/dto/update-announcement.dto";
const bcrypt = require('bcryptjs');

@Controller('admin/announcement')
export class AdminAnnouncementController {
  constructor(
    private announcementService: AnnouncementService,
    private readonly notificationService: NotificationService,
    private readonly s3Service: S3Service,
    private readonly userService: UserService
  ) { }

  @UseGuards(AccessAdminTokenGuard)
  @Get('list')
  async getList(
    @Res() res: Response,
    @Query('skip') skip: number,
    @Query('sortBy') sortBy: string,
    @Query('sortOrder') sortOrder: 'asc' | 'desc',
    @Query('limit') limit: number
  ): Promise<void> {
    let filter = {};
    const { data, total } = await this.announcementService.getList(sortBy, limit, sortOrder, skip, filter);

    res.status(HttpStatus.OK).json({ data: { announcements: data, count: total }, message: 'Announcements retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Patch(':id/update')
  @UseInterceptors(
    FilesInterceptor('files', undefined, { limits: { fileSize: 1024 * 1024 * 25 } })
  )
  async update(
    @Param('id') id: string,
    @Res() res: Response,
    @Body() updateAnnouncementDto: UpdateAnnouncementDto,
    @UploadedFiles() files: Express.Multer.File[]
  ): Promise<void> {
    const announcement = await this.announcementService.findById(id);

    if (announcement?.images?.length) {
      for (const v of announcement.images) {
        const filename = `announcement/${updateAnnouncementDto.title}/${v.split("/").pop()}`;
        await this.s3Service.deleteObject(filename);
      }
    }

    let images = null;

    // Upload file baru ke S3
    if (files?.length) {
      images = await Promise.all(
        files.map(async (file, i) => {
          const ext = file.originalname.split('.').pop();
          const sanitizedFilename = `${crypto.randomUUID()}.${ext}`;
          const key = `announcement/${updateAnnouncementDto.title}/${Date.now().toString()}-${sanitizedFilename}`;
          const fileBuffer = file.buffer;
          const contentType = file.mimetype;

          const url = await this.s3Service.generatePresignedUrl(key, contentType);
          await this.s3Service.uploadFileToS3(url, fileBuffer, contentType);

          return url.split('?')[0]; // simpan url tanpa query param
        })
      );
    }

    const updateObject = {
      ...updateAnnouncementDto
    };

    if (images !== null) {
      updateObject.images = images;
    }

    const newAnnouncement = await this.announcementService.update(id, updateObject);

    res.status(HttpStatus.OK).json({ data: { announcement: newAnnouncement }, message: 'Announcement retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Patch(':id/toggle-pop-up')
  async togglePopUp(
    @Param('id') id: string,
    @Res() res: Response
  ): Promise<void> {
    try {
      const newAnnouncement = await this.announcementService.togglePopup(id);

      res.status(HttpStatus.OK).json({ data: { announcement: newAnnouncement }, message: 'Announcement retrieved successfully' });
    } catch (err) {
      console.log(err);
    }
  }

  @UseGuards(AccessAdminTokenGuard)
  @Patch(':id/toggle-tutorial')
  async toggleTutorial(
    @Param('id') id: string,
    @Res() res: Response
  ): Promise<void> {
    try {
      const newAnnouncement = await this.announcementService.toggleTutorial(id);

      res.status(HttpStatus.OK).json({ data: { announcement: newAnnouncement }, message: 'Announcement retrieved successfully' });
    } catch (err) {
      console.log(err);
    }
  }

  @UseGuards(AccessAdminTokenGuard)
  @Get(':id/detail')
  async findById(
    @Res() res: Response,
    @Param('id') id: string
  ): Promise<void> {
    const announcement = await this.announcementService.findById(id)

    res.status(HttpStatus.OK).json({ data: { announcement }, message: 'Announcement retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post('create')
  @UseInterceptors(
    FilesInterceptor('files', undefined, { limits: { fileSize: 1024 * 1024 * 25 } })
  )
  async create(
    @Res() res: Response,
    @Body() announcementDto: CreateAnnouncementDto,
    @UploadedFiles() files: Express.Multer.File[],
  ): Promise<any> {
    const images = await Promise.all(files?.map(async (file, i) => {
      const ext = file.originalname.split('.').pop();
      const sanitizedFilename = `${crypto.randomUUID()}.${ext}`;
      const key = `announcement/${announcementDto.title}/${Date.now().toString()}-${sanitizedFilename}`;
      const fileBuffer = file.buffer;
      const contentType = file.mimetype;
      const url = await this.s3Service.generatePresignedUrl(key, contentType);
      this.s3Service.uploadFileToS3(url, fileBuffer, contentType);
      const imageUrl = url.split('?')[0];

      return imageUrl
    }));

    const announcement = await this.announcementService.create({
      ...announcementDto,
      images
    });

    res.status(HttpStatus.OK).json({ data: { announcement }, message: 'Announcement retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post('create-with-filter')
  @UseInterceptors(
    FilesInterceptor('files', undefined, { limits: { fileSize: 1024 * 1024 * 25 } })
  )
  async createWithFilter(
    @Res() res: Response,
    @Body() announcementDto: CreateAnnouncementDto,
    @UploadedFiles() files: Express.Multer.File[],
    @Query('search') search: string,
    @Query('country') country: string,
    @Query('totalMod') totalMod: string,
    @Query('isInChat') isInChat: string,
  ): Promise<any> {
    const images = await Promise.all(files?.map(async (file, i) => {
      const ext = file.originalname.split('.').pop();
      const sanitizedFilename = `${crypto.randomUUID()}.${ext}`;
      const key = `announcement/${announcementDto.title}/${Date.now().toString()}-${sanitizedFilename}`;
      const fileBuffer = file.buffer;
      const contentType = file.mimetype;
      const url = await this.s3Service.generatePresignedUrl(key, contentType);
      this.s3Service.uploadFileToS3(url, fileBuffer, contentType);
      const imageUrl = url.split('?')[0];

      return imageUrl
    }));

    const announcement = await this.announcementService.create({
      ...announcementDto,
      images,
      filter: {
        search,
        country,
        totalMod,
        isInChat,
      }
    });

    res.status(HttpStatus.OK).json({ data: { announcement }, message: 'Announcement retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post('create-by-user-logs')
  @UseInterceptors(FileInterceptor('image'))
  async createByUserLogs(
    @Res() res: Response,
    @Body() announcementDto: CreateAnnouncementDto,
    @UploadedFile() file: Express.Multer.File,
  ): Promise<any> {
    let imageUrl = null;

    if (file) {
      const fileBuffer = file.buffer;
      const ext = file.originalname.split('.').pop();
      const sanitizedFilename = `${crypto.randomUUID()}.${ext}`;
      const key = `announcement/${Date.now().toString()}-${sanitizedFilename}`;
      const contentType = file.mimetype;
      const url = await this.s3Service.generatePresignedUrl(key, contentType);
      this.s3Service.uploadFileToS3(url, fileBuffer, contentType);
      imageUrl = url.split('?')[0];
    }

    const announcement = await this.announcementService.create({
      ...announcementDto,
      isUserLogs: true,
      imageUrl
    });

    res.status(HttpStatus.OK).json({ data: { announcement }, message: 'Announcement retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Delete(':id/delete')
  async delete(
    @Param('id') id: string
  ): Promise<any> {
    const announcement = await this.announcementService.findById(id);
    if (announcement?.imageUrl) {
      const filename = `announcements/${announcement.imageUrl.split('/').pop()}`;
      this.s3Service.deleteObject(filename);
    }

    return this.announcementService.delete(id);
  }
}
