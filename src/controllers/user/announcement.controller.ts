import { Body, Controller, Get, HttpStatus, Param, Patch, Query, Req, Res, UseGuards } from '@nestjs/common';
import { AnnouncementService } from '../../services/user/announcement.service';
import { AccessTokenGuard } from '../../guards/access-user-token.guard';
import { Request, Response } from 'express';
import { AnnouncementDto } from 'src/data/user/announcement/dto/announcement.dto';

@Controller('announcement')
export class AnnouncementController {
  constructor(
    private readonly announcementService: AnnouncementService,
  ) { }

  @UseGuards(AccessTokenGuard)
  @Get(':id/detail')
  async detail(
    @Res() res: Response,
    @Req() req: Request,
    @Param('id') id: string
  ): Promise<void> {
    const userId = req['user']['sub'];

    const announcement = await this.announcementService.addView(id, userId);

    res.status(HttpStatus.OK).json({ data: { announcement }, message: 'Announcement retrieved successfully' });
  }
}
