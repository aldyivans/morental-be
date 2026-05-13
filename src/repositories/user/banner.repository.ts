import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, PipelineStage } from "mongoose";
import { Banner, BannerDocument } from "../../data/user/banner/schemas/banner.schema";
import { BannerDto } from "src/data/user/banner/dto/banner.dto";

@Injectable()
export class BannerRepository {
  constructor(
    @InjectModel(Banner.name) private bannerModel: Model<BannerDocument>,
  ) { }

  async getList(
    sortBy: string,
    limit: number,
    sortOrder: 'asc' | 'desc',
    skip: number
  ): Promise<{ data: BannerDocument[]; total: number }> {
    const pipeline: PipelineStage[] = [];

    if (sortBy && sortOrder && limit) {
      pipeline.push(
        {
          $sort: {
            [sortBy]: sortOrder === 'asc' ? 1 : -1
          },
        },
      );
      if (+limit > 0) {
        pipeline.push(
          { $skip: +skip },
          { $limit: +limit },
        );
      }
    } else if (sortBy && sortOrder) {
      pipeline.push(
        {
          $sort: {
            [sortBy]: sortOrder === 'asc' ? 1 : -1
          },
        }
      );
    } else if (skip && limit) {
      pipeline.push(
        { $skip: +skip },
        { $limit: +limit }
      );
    } else {
      pipeline.push(
        {
          $sort: {
            createdAt: -1
          },
        }
      );
    }

    const [data, countResult] = await Promise.all([
      this.bannerModel.aggregate(pipeline).exec(),
      this.bannerModel.count().exec()
    ]);

    const total = countResult;

    return { data, total };
  }

  async countAll(): Promise<number> {
    return this.bannerModel.countDocuments().exec();
  }

  async update(userId: string, updateBannerDto: BannerDto): Promise<Banner> {
    const updatedDocument = await this.bannerModel
      .findByIdAndUpdate(userId, { ...updateBannerDto, updatedAt: new Date().toISOString() }, { new: true })
      .exec();

    return updatedDocument;
  }

  async delete(id: string): Promise<Banner> {
    const mod = await this.bannerModel.findById(id).exec();

    if (!mod) {
      throw new NotFoundException(`Banner tidak ditemukan`);
    }

    return this.bannerModel.findOneAndDelete({ _id: id });
  }

  async getDetail(id: string): Promise<Banner> {
    const banner = await this.bannerModel.findById(id).exec();

    return banner;
  }

  async create(banner: BannerDto): Promise<BannerDocument> {
    const newBanner = new this.bannerModel(banner);

    return newBanner.save()
  }
}
