import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, PipelineStage } from "mongoose";
import { SearchIndex, SearchIndexDocument } from "../../data/admin/search_index/schema";
import { SearchIndexDto } from "../../data/admin/search_index/dto";

@Injectable()
export class SearchIndexRepository {
  constructor(@InjectModel(SearchIndex.name) private searchIndexModel: Model<SearchIndexDocument>) { }

  async create(searchIndex: SearchIndexDto): Promise<SearchIndexDocument> {
    const newSearchIndex = new this.searchIndexModel(searchIndex);

    return newSearchIndex.save()
  }

  async delete(id: string): Promise<SearchIndexDocument> {
    const searchIndex = await this.searchIndexModel.findById(id).exec();

    if (!searchIndex) {
      throw new NotFoundException(`Search index tidak ditemukan`);
    }

    return this.searchIndexModel.findOneAndDelete({ _id: id });
  }

  async update(searchIndexId: string, updateSearchIndexDto: SearchIndexDto): Promise<SearchIndexDocument> {
    const updatedDocument = await this.searchIndexModel
      .findByIdAndUpdate(searchIndexId, { ...updateSearchIndexDto, updatedAt: new Date().toISOString() }, { new: true })
      .exec();

    return updatedDocument;
  }

  async updateByRefId(refId: string, updateSearchIndexDto: SearchIndexDto): Promise<SearchIndexDocument> {
    const updatedDocument = await this.searchIndexModel
      .findOneAndUpdate({ refId }, { ...updateSearchIndexDto, updatedAt: new Date().toISOString() }, { new: true })
      .exec();

    return updatedDocument;
  }

  async findOne({ filter }: { filter: any }): Promise<SearchIndexDocument> {
    const searchIndex = await this.searchIndexModel.findOne(filter).exec();

    return searchIndex;
  }

  async getByRefId(refId: string): Promise<SearchIndexDocument> {
    const searchIndex = await this.searchIndexModel.findOne({ refId }).exec();

    return searchIndex;
  }

  async getList({
    limit,
    skip,
    search
  }: {
    limit: number,
    skip: number,
    search?: string
  }): Promise<{ data: SearchIndexDocument[]; total: number }> {
    let query = {}

    if (search) {
      const regexValue = search.trim();
      query = { $text: { $search: regexValue } };
    }

    const pipeline: PipelineStage[] = [
      { $match: query },
      {
        $sort: {
          score: { $meta: "textScore" }
        }
      }
    ];

    const queryCount = query;

    if (skip && limit) {
      pipeline.push(
        { $skip: +skip },
        { $limit: +limit }
      );
    }

    const [data, countResult] = await Promise.all([
      this.searchIndexModel.aggregate(pipeline).exec(),
      this.searchIndexModel.count(queryCount).exec()
    ]);

    const total = countResult;

    return { data, total };
  }
}
