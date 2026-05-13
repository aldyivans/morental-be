import { Injectable } from '@nestjs/common';
import { SearchIndexDocument } from '../../data/admin/search_index/schema';
import { SearchIndexRepository } from '../../repositories/admin/search_index.repository';
import { SearchIndexDto } from '../../data/admin/search_index/dto';

@Injectable()
export class SearchIndexService {
  constructor(private readonly searchIndexRepository: SearchIndexRepository) { }

  async create(searchIndex: SearchIndexDto): Promise<SearchIndexDocument> {
    return this.searchIndexRepository.create(searchIndex)
  }

  async delete(id: string): Promise<SearchIndexDocument> {
    return this.searchIndexRepository.delete(id)
  }

  async update(searchIndexId: string, updateSearchIndexDto: SearchIndexDto): Promise<SearchIndexDocument> {
    return this.searchIndexRepository.update(searchIndexId, updateSearchIndexDto)
  }

  async updateByRefId(refId: string, updateSearchIndexDto: SearchIndexDto): Promise<SearchIndexDocument> {
    return this.searchIndexRepository.updateByRefId(refId, updateSearchIndexDto)
  }

  async getByRefId(refId: string): Promise<SearchIndexDocument> {
    return this.searchIndexRepository.getByRefId(refId)
  }

  async findOne({ filter }: { filter: any }): Promise<SearchIndexDocument> {
    return this.searchIndexRepository.findOne({ filter })
  }

  async getList({
    limit,
    skip,
    search,
  }: {
    limit: number,
    skip: number,
    search?: string
  }): Promise<{ data: SearchIndexDocument[]; total: number }> {
    return this.searchIndexRepository.getList({ limit, skip, search })
  }
}
