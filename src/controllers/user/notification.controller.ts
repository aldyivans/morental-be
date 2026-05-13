import {
  Body,
  Controller,
  Get,
  HttpException,
  HttpStatus,
  Param,
  Post,
  Query,
  Req,
  Res,
  UseGuards
} from '@nestjs/common';
import { NotificationService } from '../../services/user/notification.service';
import { AccessTokenGuard } from '../../guards/access-user-token.guard';
import { Response, Request } from 'express';

@Controller('notification')
export class NotificationController {
  constructor(
    private notificationService: NotificationService
  ) { }

  @UseGuards(AccessTokenGuard)
  @Get('list')
  async getList(
    @Res() res: Response,
    @Query('userId') userId: string,
    @Query('title') titles: string,
    @Query('notTitle') notTitle: string
  ): Promise<void> {
    const titleList = titles?.split('|');

    const data = await this.notificationService.getListByRecipientRole(
      userId,
      titleList,
      notTitle === "1"
    );

    res.status(HttpStatus.OK).json({ data: { notifications: data }, message: 'Notifications retrieved successfully' });
  }

  @UseGuards(AccessTokenGuard)
  @Post(':id/read')
  async read(
    @Res() res: Response,
    @Param('id') id: string
  ): Promise<void> {
    const notification = await this.notificationService.read(id);

    res.status(HttpStatus.OK).json({ data: { notification }, message: 'Notification Read' });
  }

  @UseGuards(AccessTokenGuard)
  @Post('read-all')
  async readAll(
    @Res() res: Response,
    @Req() req: Request,
  ): Promise<void> {
    const userId = req['user']['sub'];
    const notifications = await this.notificationService.readAll(userId);

    res.status(HttpStatus.OK).json({ data: { notifications }, message: 'Notifications Read' });
  }

  @UseGuards(AccessTokenGuard)
  @Post('subscribe')
  async subscribe(
    @Res() res: Response,
    @Req() req: Request,
    @Body() subscription: any
  ) {
    const userId = req['user']['sub'];
    const subs = await this.notificationService.find({
      'subscription.endpoint': subscription.endpoint
    });

    if (subs.length) {
      throw new HttpException("Subscription already exists for this device.", HttpStatus.CONFLICT);
    }

    await this.notificationService.pushSubscription({
      userId,
      subscription
    });
    res.status(HttpStatus.OK).json({ message: 'Subscription added successfully!' });
  }

  @UseGuards(AccessTokenGuard)
  @Post('push')
  async pushNotification(
    @Res() res: Response,
    @Req() req: Request
  ) {
    const userId = req['user']['sub'];
    const subs = await this.notificationService.find({ userId });
    const notificationPromises = subs.map(sub => {
      this.notificationService.pushNotification(sub.subscription, {
        title: "testing",
        body: "testing-body"
      });
    });

    await Promise.all(notificationPromises);
    res.status(HttpStatus.OK).json({ message: 'Notification sent!' });
  }
}
