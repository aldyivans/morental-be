import { Injectable } from '@nestjs/common';
import { HelpChat, HelpChatDocument } from '../../data/user/helpChat/schemas/helpChat.schema';
import { HelpChatRepository } from '../../repositories/user/helpChat.repository';
import { HelpChatDto } from '../../data/user/helpChat/dto/helpChat.dto';
import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { UserDocument } from '../../data/user/user/schemas/user.schema';
import { HelpChatGroupDocument } from '../../data/user/helpChatGroup/schema';
import { NotificationService } from './notification.service';

@Injectable()
@WebSocketGateway()
export class HelpChatService {
  constructor(
    private readonly helpChatRepository: HelpChatRepository,
    private readonly notificationService: NotificationService
  ) { }
  @WebSocketServer()
  server: Server;

  async getDetail(id: string): Promise<HelpChatDocument> {
    return this.helpChatRepository.getDetail(id)
  }

  async getList(
    limit: number,
    skip: number,
    sortBy: string,
    sortOrder: 'asc' | 'desc',
    filter?: { [key: string]: any },
    search?: string,
  ): Promise<{ data: HelpChat[]; total: number; totalUnread: number; }> {
    return this.helpChatRepository.getList(
      limit,
      skip,
      sortBy,
      sortOrder,
      search,
      filter
    )
  }

  async getListGroup(
    limit: number,
    skip: number,
    filter?: { [key: string]: any }
  ): Promise<{ data: HelpChat[]; total: number; unreadTotal: number; }> {
    return this.helpChatRepository.getListGroup(limit, skip, filter)
  }

  async getListByUserId(userId: string): Promise<HelpChat[]> {
    return this.helpChatRepository.getListByUserId(userId)
  }

  // async emitHelpChat(helpChat: HelpChatDto, user: UserDocument, chatHelpGroup: HelpChatGroupDocument) {
  //   const result = {
  //     ...helpChat,
  //     user
  //   }

  //   this.server.emit('chatHelp', { chatHelp: result, chatHelpGroup });
  // }

  async emitHelpChat(helpChat: HelpChatDocument, user: UserDocument, chatHelpGroup: HelpChatGroupDocument) {
    const result = {
      ...helpChat,
      user
    }

    this.server.emit('chatHelp', { chat: result, chatGroup: chatHelpGroup });
  }

  async createHelpChat(helpChatDto: HelpChatDto, user: UserDocument, helpChatGroup: HelpChatGroupDocument): Promise<HelpChatDocument> {
    const chatHelp = await this.helpChatRepository.create({
      ...helpChatDto
    })
    await this.emitHelpChat(chatHelp, user, helpChatGroup)

    return chatHelp
  }

  async readAll(userId: string, type: string): Promise<void> {
    this.server.emit('helpChatRead', { userId, type });

    this.helpChatRepository.readAll(userId, type);
  }

  async endChat(userId: string): Promise<void> {
    return this.helpChatRepository.endChat(userId);
  }

  async update(helpChatDto: HelpChatDto, id: string): Promise<HelpChatDocument> {
    return this.helpChatRepository.update(helpChatDto, id);
  }

  async deleteById(id: string) {
    return this.helpChatRepository.deleteById(id);
  }

  async findById(id: string) {
    return this.helpChatRepository.findById(id);
  }
}
