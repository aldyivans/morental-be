import {
  Controller,
  Get,
  HttpStatus,
  Query,
  Res,
  UseGuards
} from '@nestjs/common';
import { BannerService } from '../../services/user/banner.service';
import { AccessTokenGuard } from '../../guards/access-user-token.guard';
import { Response } from 'express';

@Controller('banner')
export class BannerController {
  constructor(
    private bannerService: BannerService
  ) { }

  @UseGuards(AccessTokenGuard)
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
}
