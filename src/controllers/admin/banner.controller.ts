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
  UseGuards,
  UseInterceptors
} from '@nestjs/common';
import { BannerService } from '../../services/user/banner.service';
import { AccessAdminTokenGuard } from '../../guards/access-admin-token.guard';
import { Response } from 'express';
import { S3Service } from 'src/services/s3.service';
import { FileInterceptor } from '@nestjs/platform-express';
import { BannerDto } from 'src/data/user/banner/dto/banner.dto';

@Controller('admin/banner')
export class AdminBannerController {
  constructor(
    private bannerService: BannerService,
    private readonly s3Service: S3Service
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
    const { data: banners, total } = await this.bannerService.getList(sortBy, limit, sortOrder, skip);

    res.status(HttpStatus.OK).json({ data: { banners, total }, message: 'Banners retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post("create")
  @UseInterceptors(FileInterceptor('image'))
  async createBanner(
    @Res() res: Response,
    @Body() createBannerDto: BannerDto,
    @UploadedFile() file: Express.Multer.File
  ): Promise<void> {
    let imageUrl = null;

    if (file) {
      const fileBuffer = file.buffer;
      const ext = file.originalname.split('.').pop();
      const sanitizedFilename = `${crypto.randomUUID()}.${ext}`;
      const key = `banners/${createBannerDto.title}/${Date.now().toString()}-${sanitizedFilename}`;
      const contentType = file.mimetype;
      const url = await this.s3Service.generatePresignedUrl(key, contentType);
      this.s3Service.uploadFileToS3(url, fileBuffer, contentType);
      imageUrl = url.split('?')[0];
    }

    const response = await this.bannerService.createBanner({
      ...createBannerDto,
      imageUrl
    });

    const data = {
      _id: response._id,
      title: response.title,
      description: response.description,
      link: response.link,
      imageUrl
    }

    res.status(HttpStatus.OK).json({ data: { banner: data }, message: 'Banners retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Patch(':id/update')
  @UseInterceptors(FileInterceptor('image'))
  async updateBanner(
    @Param('id') id: string,
    @Res() res: Response,
    @Body() updateBannerDto: BannerDto,
    @UploadedFile() file: Express.MulterS3.File
  ): Promise<void> {
    const banner = await this.bannerService.getDetail(id);
    let imageUrl: string;

    if (file) {
      const fileBuffer = file.buffer;
      const ext = file.originalname.split('.').pop();
      const sanitizedFilename = `${crypto.randomUUID()}.${ext}`;
      const key = `banners/${banner.title}/${Date.now().toString()}-${sanitizedFilename}`;
      const contentType = file.mimetype;
      if (banner?.imageUrl) {
        const filename = `banners/${banner.title}/${banner.imageUrl.split("/").pop()}`;
        this.s3Service.deleteObject(filename);
      }
      const url = await this.s3Service.generatePresignedUrl(key, contentType);
      this.s3Service.uploadFileToS3(url, fileBuffer, contentType);

      imageUrl = url.split('?')[0];
    } else {
      imageUrl = banner.imageUrl;
    }

    const newBanner = await this.bannerService.update(id, {
      ...updateBannerDto,
      imageUrl
    });

    res.status(HttpStatus.OK).json({ data: { banner: newBanner }, message: 'Banner retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Delete(':id/delete')
  async delete(
    @Param('id') id: string
  ): Promise<any> {
    const banner = await this.bannerService.getDetail(id);
    if (banner.imageUrl) {
      const filename = `banners/${banner.title}/${banner.imageUrl.split('/').pop()}`;
      this.s3Service.deleteObject(filename);
    }

    return this.bannerService.delete(id);
  }

  @UseGuards(AccessAdminTokenGuard)
  @Get(':id/detail')
  async detail(
    @Res() res: Response,
    @Param('id') id: string
  ): Promise<void> {
    const banner = await this.bannerService.getDetail(id);

    res.status(HttpStatus.OK).json({ data: { banner }, message: 'Banner retrieved successfully' });
  }
}
