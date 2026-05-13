import { Injectable } from '@nestjs/common';
import { HelpChatGroup, HelpChatGroupDocument } from '../../data/user/helpChatGroup/schema';
import { HelpChatGroupRepository } from '../../repositories/user/helpChatGroup.repository';
import { HelpChatGroupDto } from '../../data/user/helpChatGroup/dto';
import { UpdateHelpChatGroupDto } from 'src/data/user/helpChatGroup/update.dto';

@Injectable()
export class HelpChatGroupService {
  constructor(
    private readonly helpChatGroupRepository: HelpChatGroupRepository
  ) { }

  async getDetail(id: string): Promise<HelpChatGroupDocument> {
    return this.helpChatGroupRepository.getDetail(id)
  }

  async getList(
    limit: number,
    skip: number,
    filter?: { [key: string]: any }
  ): Promise<{ data: HelpChatGroup[]; total: number; unreadTotal: number; }> {
    return this.helpChatGroupRepository.getList(
      limit,
      skip,
      filter
    )
  }

  async getListByUserId(userId: string): Promise<HelpChatGroup[]> {
    return this.helpChatGroupRepository.getListByUserId(userId)
  }

  async getLatestChatByUserId(userId: string, type?: string): Promise<HelpChatGroupDocument> {
    return this.helpChatGroupRepository.getLatestChatByUserId(userId, type)
  }

  async create(helpChatGroupDto: HelpChatGroupDto): Promise<HelpChatGroupDocument> {
    return this.helpChatGroupRepository.create({
      ...helpChatGroupDto
    })
  }

  async update(helpChatGroupDto: UpdateHelpChatGroupDto, id: string): Promise<HelpChatGroupDocument> {
    return this.helpChatGroupRepository.update(helpChatGroupDto, id);
  }
}
