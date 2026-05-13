import { Injectable } from '@nestjs/common';
import { Banner, BannerDocument } from '../../data/user/banner/schemas/banner.schema';
import { BannerRepository } from '../../repositories/user/banner.repository';
import { BannerDto } from '../../data/user/banner/dto/banner.dto';

@Injectable()
export class BannerService {
  constructor(private readonly bannerRepository: BannerRepository) { }

  async getList(sortBy: string, limit: number, sortOrder: 'asc' | 'desc', skip: number): Promise<{ data: Banner[]; total: number }> {
    return this.bannerRepository.getList(sortBy, limit, sortOrder, skip)
  }

  async countAll(): Promise<number> {
    return this.bannerRepository.countAll();
  }

  async getDetail(id: string): Promise<Banner> {
    return this.bannerRepository.getDetail(id)
  }

  async update(userId: string, updateUserDto: BannerDto): Promise<Banner> {
    return this.bannerRepository.update(userId, updateUserDto);
  }

  async delete(id: string): Promise<Banner> {
    return this.bannerRepository.delete(id)
  }

  async createBanner(modDto: BannerDto): Promise<BannerDocument> {
    const payload = {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...modDto
    }
    return this.bannerRepository.create(payload)
  }
}
