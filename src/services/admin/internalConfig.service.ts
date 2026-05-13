import { Injectable } from '@nestjs/common';
import { InternalConfig, InternalConfigDocument } from '../../data/admin/internalConfig/schema';
import { InternalConfigRepository } from '../../repositories/admin/internalConfig.repository';
import { InternalConfigDto } from '../../data/admin/internalConfig/dto';

@Injectable()
export class InternalConfigService {
  constructor(private readonly internalConfigRepository: InternalConfigRepository) { }

  async getDetail(): Promise<InternalConfigDocument> {
    return this.internalConfigRepository.find()
  }

  async update(id: string, updateInternalConfigDto: InternalConfigDto): Promise<InternalConfig> {
    return this.internalConfigRepository.update(id, updateInternalConfigDto);
  }

  async create(adminNoteDto: InternalConfigDto): Promise<InternalConfigDocument> {
    const payload = {
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...adminNoteDto
    }
    return this.internalConfigRepository.create(payload)
  }
}
