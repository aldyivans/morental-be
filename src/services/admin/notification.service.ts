import { Injectable } from '@nestjs/common';
import { NotificationDocument } from '../../data/admin/notification/schemas/notification.schema';
import { NotificationAdminRepository } from '../../repositories/admin/notification.repository';
import { NotificationAdminDto } from '../../data/admin/notification/dto/notification.dto';
import { Server } from 'socket.io';
import { MessageBody, WebSocketGateway, WebSocketServer } from '@nestjs/websockets';

@Injectable()
@WebSocketGateway()
export class NotificationAdminService {
  constructor(
    private readonly notificationRepository: NotificationAdminRepository,
  ) { }
  @WebSocketServer()
  server: Server;

  async dropCollection() {
    return this.notificationRepository.dropCollection()
  }

  async emitNotification(@MessageBody() notification: NotificationAdminDto) {
    this.server.emit('notificationAdmin', { notification: notification });
  }

  async createNotification(notificationAdminDto: NotificationAdminDto): Promise<NotificationDocument> {
    const payload = {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...notificationAdminDto
    }

    this.emitNotification(payload);

    // const admins = await this.adminService.findByRole(notificationAdminDto.recipientRole);

    // if (admins) {
    //   admins.map(v => {
    //     this.emailService.sendNotification({
    //       ...notificationAdminDto,
    //       recipient: v
    //     })
    //   })
    // }
    return this.notificationRepository.create(payload)
  }

  async getListByRecipientRole(recipientRole: string): Promise<NotificationDocument[]> {
    return this.notificationRepository.findByRole(recipientRole)
  }

  async getList(
    titles: string[],
    notTitle?: boolean,
    filter?: { [key: string]: any }
  ): Promise<NotificationDocument[]> {
    const data = this.notificationRepository.find(
      titles,
      notTitle,
      filter
    )
    // this.notificationRepository.findMigrateChatGroup(
    //   titles,
    //   notTitle,
    //   filter
    // )

    return data
  }

  async read(id: string): Promise<NotificationDocument> {
    return this.notificationRepository.read(id)
  }

  async readAll(recipient: string, titles?: string[], notTitle?: boolean): Promise<void> {
    return this.notificationRepository.readAll(recipient, titles, notTitle);
  }
}
