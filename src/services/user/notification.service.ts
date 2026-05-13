import { Injectable } from '@nestjs/common';
import { NotificationDocument } from '../../data/user/notification/schemas/notification.schema';
import { NotificationRepository } from '../../repositories/user/notification.repository';
import { NotificationDto } from '../../data/user/notification/dto/notification.dto';
import { EmailService } from './email.service';
import { MessageBody, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { UserDocument } from '../../data/user/user/schemas/user.schema';
import * as webPush from 'web-push';
import { NotifSubscriptionDto } from '../../data/user/notifSubscription/dto';
import { ClaimStatus } from '../../utils/enums/ClaimStatusTypes';
import { LostReportType } from '../../utils/enums/lostReportStatusTypes';
import { CommonStatusType } from '../../utils/enums/CommonStatusTypes';
import { Ownership } from '../../utils/enums/OwnershipTypes';
import { delay } from '../../utils/helper/delay';
import { ConfigService } from '@nestjs/config';

@Injectable()
@WebSocketGateway()
export class NotificationService {
  constructor(
    private readonly notificationRepository: NotificationRepository,
    private readonly emailService: EmailService,
    private configService: ConfigService,
  ) {
    webPush.setVapidDetails(
      'mailto:noreply@vapezoo.id',
      this.configService.get<string>('WEB_PUSH_PUBLIC_KEY'),
      this.configService.get<string>('WEB_PUSH_PRIVATE_KEY')
    );
  }

  @WebSocketServer()
  server: Server;

  async pushNotification(subscription: any, payload: any) {
    try {
      const response = await webPush.sendNotification(subscription, JSON.stringify(payload));
      console.log('Notification sent successfully!', response);
    } catch (error) {
      if (error.statusCode === 410 || error.statusCode === 404) {
        await this.notificationRepository.deleteSubscription(subscription);
      } else {
        console.error('Error sending notification:', error);
      }
    }
  }

  async pushSubscription(subscriptionDto: NotifSubscriptionDto) {
    const payload = {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...subscriptionDto
    }
    this.notificationRepository.pushSubscription(payload)
  }

  async find(filter?: { [key: string]: any }) {
    const existingSubscription = await this.notificationRepository.find(filter);

    return existingSubscription
  }

  async emitNotification(@MessageBody() notification: NotificationDto) {
    this.server.emit('notification', { notification: notification });
  }

  async createNotification(notificationDto: NotificationDto): Promise<NotificationDocument> {
    let title = notificationDto.title;
    let url = "";

    if (ClaimStatus.getStr(notificationDto.title)) {
      url = `${this.configService.get<string>('REACT_APP_HOST')}/ticket/${notificationDto.claimId}/detail`;
      title = notificationDto.recipient?.language === 'en' ? ClaimStatus.getStr(notificationDto.title) : ClaimStatus.getStrIdn(notificationDto.title)
    }
    if (LostReportType.getStr(notificationDto.title)) {
      url = `${this.configService.get<string>('REACT_APP_HOST')}/lost-report/${notificationDto.claimId}/detail`;
      title = notificationDto.recipient?.language === 'en' ? LostReportType.getStr(notificationDto.title) : LostReportType.getStrIdn(notificationDto.title)
    }
    if (CommonStatusType.getStr(notificationDto.title)) {
      title = notificationDto.recipient?.language === 'en' ? CommonStatusType.getStr(notificationDto.title) : CommonStatusType.getStrIdn(notificationDto.title)
      if (notificationDto.title === "NFC_UPGRADE") url = `${this.configService.get<string>('REACT_APP_HOST')}/ticket/create?modId=${notificationDto.claimId}`;
      if (notificationDto.title === "NEW_MESSAGE_HELP") url = `${this.configService.get<string>('REACT_APP_HOST')}/chat-help`;
    }
    if (Ownership.getStr(notificationDto.title)) {
      title = notificationDto.recipient?.language === 'en' ? Ownership.getStr(notificationDto.title) : Ownership.getStrIdn(notificationDto.title)
      if (notificationDto.title !== "UNLINK_OWNERSHIP") url = `${this.configService.get<string>('REACT_APP_HOST')}/my-mod/${notificationDto.claimId}/detail`;
    }
    if (notificationDto.claimId === "ANNOUNCEMENT") {
      url = `${this.configService.get<string>('REACT_APP_HOST')}/?annoucementOpen=${notificationDto.title}`;
      title = notificationDto.title
    }

    const subs = await this.notificationRepository.find({
      userId: notificationDto.recipient?._id
    });
    const notificationPromises = subs.map(sub => {
      this.pushNotification(sub.subscription, {
        title,
        body: notificationDto.message,
        url
      });
    });

    Promise.all(notificationPromises);

    const payload = {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...notificationDto
    }
    this.emitNotification({
      ...payload,
      recipient: `${notificationDto.recipient?._id}`
    });

    if (!notificationDto.noEmail) {
      this.emailService.sendNotification({ ...notificationDto, url })
    }

    return this.notificationRepository.create({
      ...payload,
      recipient: `${notificationDto.recipient?._id}`
    })
  }

  async createRejectNotification(notificationDto: NotificationDto, image?: string): Promise<NotificationDocument> {
    const subs = await this.notificationRepository.find({
      userId: notificationDto.recipient?._id
    });
    const notificationPromises = subs.map(sub => {
      this.pushNotification(sub.subscription, {
        title: notificationDto.title,
        body: notificationDto.message
      });
    });

    Promise.all(notificationPromises);

    const payload = {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...notificationDto
    }
    this.emitNotification({
      ...payload,
      recipient: `${notificationDto.recipient?._id}`
    });
    this.emailService.sendRejectNotification(notificationDto, image)

    return this.notificationRepository.create({
      ...payload,
      recipient: `${notificationDto.recipient?._id}`
    })
  }

  async sendEventNotification(notificationDto: NotificationDto): Promise<NotificationDocument> {
    const subs = await this.notificationRepository.find({
      userId: notificationDto.recipient?._id
    });
    const notificationPromises = subs.map(sub => {
      this.pushNotification(sub.subscription, {
        title: notificationDto.title,
        body: notificationDto.message
      });
    });

    Promise.all(notificationPromises);

    const payload = {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...notificationDto
    }
    this.emitNotification({
      ...payload,
      recipient: `${notificationDto.recipient?._id}`
    });
    this.emailService.sendEventNotification(notificationDto)

    return this.notificationRepository.create({
      ...payload,
      recipient: `${notificationDto.recipient?._id}`
    })
  }

  async createBlastNotification({
    notificationDto,
    users,
    withEmail,
    withNotif,
    batchSize = 100,
    delayTime = 0,
    title,
    message,
    category,
    pic,
  }: {
    notificationDto: NotificationDto;
    users: UserDocument[];
    withEmail: boolean;
    withNotif: boolean;
    batchSize?: number;
    delayTime?: number;
    title?: string;
    message?: string;
    category?: string;
    pic?: string;
  }): Promise<void> {
    if (!users?.length) return;

    let completedNotif = 0;
    let completedEmail = 0;
    const totalUsers = users.length;

    for (let i = 0; i < totalUsers; i += batchSize) {
      const batch = users.slice(i, i + batchSize);

      for (const user of batch) {
        /* ================= NOTIFICATION ================= */
        if (withNotif) {
          try {
            const payload = {
              ...notificationDto,
              recipient: user._id.toString(),
              createdAt: new Date().toISOString(),
              updatedAt: new Date().toISOString(),
            };

            this.emitNotification(payload);
            await this.notificationRepository.create(payload);
          } catch (error) {
            console.error(
              `Gagal kirim notifikasi ke user ${user._id}:`,
              error
            );
          } finally {
            completedNotif++;
            this.server.emit('notifBlastNotificationProgress', {
              notifProgressPercentage:
                (completedNotif / totalUsers) * 100,
            });
          }
        }

        /* ================= EMAIL ================= */
        if (withEmail) {
          try {
            await this.emailService.sendBlastNotification(
              {
                ...notificationDto,
                title,
                message,
                pic,
                recipient: user,
              },
              user.country,
              category
            );
          } catch (error) {
            console.error(
              `Gagal kirim email ke user ${user._id}:`,
              error
            );
          } finally {
            completedEmail++;
            this.server.emit('emailBlastNotificationProgress', {
              emailProgressPercentage:
                (completedEmail / totalUsers) * 100,
            });
          }
        }
      }

      console.log(`Batch ${Math.floor(i / batchSize) + 1} selesai`);

      if (i + batchSize < totalUsers) {
        this.server.emit('blastNotificationDelay', {
          delayTime: new Date(Date.now() + delayTime * 60 * 1000),
        });

        await delay(delayTime);
      }
    }
  }

  async getListByRecipientRole(
    userId: string,
    titles: string[],
    notTitle?: boolean,
  ): Promise<NotificationDocument[]> {
    return this.notificationRepository.findByUserId(
      userId,
      titles,
      notTitle,
    )
  }

  async read(id: string): Promise<NotificationDocument> {
    return this.notificationRepository.read(id)
  }

  async readAll(userId: string): Promise<void> {
    return this.notificationRepository.readAll(userId);
  }
}
