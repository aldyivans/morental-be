import { Injectable } from '@nestjs/common';
import { AnnouncementRepository } from '../../repositories/user/announcement.repository';
import { AnnouncementDto } from '../../data/user/announcement/dto/announcement.dto';
import { AnnouncementDocument, Announcement } from '../../data/user/announcement/schemas/announcement.schema';
import { UpdateAnnouncementDto } from 'src/data/user/announcement/dto/update-announcement.dto';

@Injectable()
export class AnnouncementService {
  constructor(
    private readonly announcementRepository: AnnouncementRepository
  ) { }

  async findById(announcementId: string): Promise<AnnouncementDocument> {
    return this.announcementRepository.findById(announcementId)
  }

  async getList(sortBy: string, limit: number, sortOrder: 'asc' | 'desc', skip: number, filter?: { [key: string]: any }): Promise<{ data: AnnouncementDocument[]; total: number }> {
    return this.announcementRepository.getList(sortBy, limit, sortOrder, skip, filter)
  }

  async countAll(): Promise<number> {
    return this.announcementRepository.countAll();
  }

  async create(announcementDto: AnnouncementDto): Promise<Announcement> {
    return this.announcementRepository.create({
      ...announcementDto
    })
  }

  async update(announcementId: string, updateAnnouncementDto: UpdateAnnouncementDto): Promise<Announcement> {
    return this.announcementRepository.update(announcementId, updateAnnouncementDto);
  }

  async togglePopup(announcementId: string): Promise<Announcement> {
    return this.announcementRepository.togglePopup(announcementId);
  }

  async toggleTutorial(announcementId: string): Promise<Announcement> {
    return this.announcementRepository.toggleTutorial(announcementId);
  }


  async addView(announcementId: string, userId: string): Promise<Announcement> {
    return this.announcementRepository.addView(announcementId, userId);
  }

  async delete(id: string): Promise<Announcement> {
    return this.announcementRepository.delete(id)
  }
}
