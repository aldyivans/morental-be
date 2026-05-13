import { Injectable } from '@nestjs/common';
import { Analytic, AnalyticDocument } from '../../data/user/analytic/schema';
import { AnalyticRepository } from '../../repositories/user/analytic.repository';
import { AnalyticDto } from '../../data/user/analytic/dto';

@Injectable()
export class AnalyticService {
  constructor(private readonly analyticRepository: AnalyticRepository) { }

  async getListById(ownerId: string): Promise<AnalyticDocument[]> {
    return this.analyticRepository.findById(ownerId)
  }

  async getList({ filter, fromDate, toDate }: { filter?: { type?: string; action?: string; country?: string }, fromDate?: string, toDate?: string }): Promise<{ data: AnalyticDocument[]; total: number }> {
    return this.analyticRepository.getList({ filter, fromDate, toDate })
  }

  async create(analyticDto: AnalyticDto): Promise<AnalyticDocument> {
    const payload = {
      ...analyticDto
    }
    return this.analyticRepository.create(payload)
  }
}
