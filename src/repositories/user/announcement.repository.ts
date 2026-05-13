import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model, PipelineStage } from "mongoose";
import { Announcement, AnnouncementDocument } from "../../data/user/announcement/schemas/announcement.schema";
import { AnnouncementDto } from "src/data/user/announcement/dto/announcement.dto";
import { UpdateAnnouncementDto } from "src/data/user/announcement/dto/update-announcement.dto";

@Injectable()
export class AnnouncementRepository {
  constructor(
    @InjectModel(Announcement.name) private announcementModel: Model<AnnouncementDocument>
  ) { }

  async findById(announcementId: string): Promise<AnnouncementDocument> {
    const announcement = await this.announcementModel.findById(announcementId);
    return announcement
  }

  async create(announcement: AnnouncementDto): Promise<AnnouncementDocument> {
    const newAnnouncement = new this.announcementModel({
      ...announcement,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return newAnnouncement.save()
  }

  async getList(
    sortBy: string,
    limit: number,
    sortOrder: 'asc' | 'desc',
    skip: number,
    filter?: { [key: string]: any }
  ): Promise<{ data: AnnouncementDocument[]; total: number }> {
    const pipeline: PipelineStage[] = [
      { $match: filter }
    ]

    const countPipeline = [...pipeline, { $count: 'total' }];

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
      this.announcementModel.aggregate(pipeline).exec(),
      this.announcementModel.aggregate(countPipeline).exec()
    ]);

    const total = countResult.length > 0 ? countResult[0].total : 0;

    return { data, total };
  }

  async countAll(): Promise<number> {
    return this.announcementModel.countDocuments().exec();
  }

  async update(announcementId: string, updateAnnouncementDto: UpdateAnnouncementDto): Promise<Announcement> {
    const updatedDocument = await this.announcementModel
      .findByIdAndUpdate(announcementId, { ...updateAnnouncementDto, updatedAt: new Date().toISOString() }, { new: true })
      .exec();

    return updatedDocument;
  }

  async togglePopup(id: string): Promise<Announcement> {
    const currentActive = await this.announcementModel.findOne({ isPopUpShow: true });

    if (currentActive) {
      if (currentActive._id.toString() === id) {
        // Jika id sama → toggle off
        await this.announcementModel.updateOne(
          { _id: id },
          { $set: { isPopUpShow: false } },
        );
      } else {
        // Jika id berbeda → matikan yang lama
        await this.announcementModel.updateOne(
          { _id: currentActive._id },
          { $set: { isPopUpShow: false } },
        );
      }
    }

    // Aktifkan id baru (baik saat tidak ada aktif, atau setelah mematikan yang lama)
    return this.announcementModel.findByIdAndUpdate(
      id,
      { $set: { isPopUpShow: true } },
      { new: true },
    );
  }

  async toggleTutorial(id: string): Promise<Announcement> {
    const currentActive = await this.announcementModel.findOne({ isTutorial: true });

    if (currentActive) {
      if (currentActive._id.toString() === id) {
        // Jika id sama → toggle off
        await this.announcementModel.updateOne(
          { _id: id },
          { $set: { isTutorial: false } },
        );
      } else {
        // Jika id berbeda → matikan yang lama
        await this.announcementModel.updateOne(
          { _id: currentActive._id },
          { $set: { isTutorial: false } },
        );
      }
    }

    // Aktifkan id baru (baik saat tidak ada aktif, atau setelah mematikan yang lama)
    return this.announcementModel.findByIdAndUpdate(
      id,
      { $set: { isTutorial: true } },
      { new: true },
    );
  }


  async addView(announcementId: string, userId: string): Promise<Announcement> {
    const announcement = await this.announcementModel.findById(announcementId);
    if (!announcement) throw new NotFoundException('announcement not found');

    if (!announcement.views.includes(userId)) {
      announcement.views.push(userId);
      await announcement.save();
    }

    return announcement;
  }

  async delete(id: string): Promise<Announcement> {
    const mod = await this.announcementModel.findById(id).exec();

    if (!mod) {
      throw new NotFoundException(`Sparepart tidak ditemukan`);
    }

    return this.announcementModel.findOneAndDelete({ _id: id });
  }

  async updatePassword(announcementId: string, password: string): Promise<Announcement> {
    const updatedDocument = await this.announcementModel
      .findByIdAndUpdate(announcementId, { password, updatedAt: new Date().toISOString() }, { new: true })
      .exec();

    return updatedDocument;
  }
}
