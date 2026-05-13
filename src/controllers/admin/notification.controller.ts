import {
  Body,
  Controller,
  Get,
  HttpStatus,
  Param,
  Post,
  Query,
  Res,
  UseGuards
} from '@nestjs/common';
import { NotificationAdminService } from '../../services/admin/notification.service';
import { AccessAdminTokenGuard } from '../../guards/access-admin-token.guard';
import { Response } from 'express';

@Controller('admin/notification')
export class NotificationAdminController {
  constructor(
    private notificationAdminService: NotificationAdminService
  ) { }

  @UseGuards(AccessAdminTokenGuard)
  @Get('list')
  async getList(
    @Res() res: Response,
    @Query('role') role: string,
    @Query('title') titles: string,
    @Query('notTitle') notTitle: string
  ): Promise<void> {
    const titleList = titles?.split('|');
    let filter = {};
    if (role) filter['recipientRole'] = role;

    const data = await this.notificationAdminService.getList(
      titleList,
      notTitle === "1",
      filter
    );

    res.status(HttpStatus.OK).json({ data: { notifications: data }, message: 'Notifications retrieved successfully' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post(':id/read')
  async read(
    @Res() res: Response,
    @Param('id') id: string
  ): Promise<void> {
    const notification = await this.notificationAdminService.read(id);

    res.status(HttpStatus.OK).json({ data: { notification }, message: 'Notification Read' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post(':adminId/read-all')
  async readAll(
    @Res() res: Response,
    @Param('adminId') adminId: string,
    @Query('title') titles: string,
    @Query('notTitle') notTitle: string
  ): Promise<void> {
    const titleList = titles?.split('|');

    const notifications = await this.notificationAdminService.readAll(adminId, titleList, notTitle === "1");

    res.status(HttpStatus.OK).json({ data: { notifications }, message: 'Notifications Read' });
  }

  @UseGuards(AccessAdminTokenGuard)
  @Post('drop-collection')
  async dropCollection(
    @Res() res: Response
  ): Promise<void> {
    await this.notificationAdminService.dropCollection();

    res.status(HttpStatus.OK).json({ message: 'drop retrieved successfully' });
  }
}
