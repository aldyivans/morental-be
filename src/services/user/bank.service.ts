import { Injectable } from '@nestjs/common';
import { Bank, BankDocument } from '../../data/user/bank/schemas/bank.schema';
import { BankRepository } from '../../repositories/user/bank.repository';
import { BankDto } from '../../data/user/bank/dto/bank.dto';

@Injectable()
export class BankService {
  constructor(private readonly bankRepository: BankRepository) { }

  async getListById(ownerId: string): Promise<BankDocument[]> {
    return this.bankRepository.findById(ownerId)
  }

  async getList(sortBy: string, limit: number, sortOrder: 'asc' | 'desc', skip: number): Promise<{ data: BankDocument[]; total: number }> {
    return this.bankRepository.getList(sortBy, limit, sortOrder, skip)
  }

  async countAll(): Promise<number> {
    return this.bankRepository.countAll();
  }

  async getDetail(id: string): Promise<BankDocument> {
    return this.bankRepository.getDetail(id)
  }

  async update(userId: string, updateBankDto: BankDto): Promise<Bank> {
    return this.bankRepository.update(userId, updateBankDto);
  }

  async delete(id: string): Promise<BankDocument> {
    return this.bankRepository.delete(id)
  }

  async createBank(bankDto: BankDto): Promise<BankDocument> {
    const payload = {
      ...bankDto
    }
    return this.bankRepository.create(payload)
  }
}
