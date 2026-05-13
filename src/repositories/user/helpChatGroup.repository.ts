import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, PipelineStage, Types } from "mongoose";
import { HelpChatGroup, HelpChatGroupDocument } from "../../data/user/helpChatGroup/schema";
import { HelpChatGroupDto } from "../../data/user/helpChatGroup/dto";
import { Cron } from "@nestjs/schedule";
import { subMonths } from "date-fns";
import { UpdateHelpChatGroupDto } from "src/data/user/helpChatGroup/update.dto";

@Injectable()
export class HelpChatGroupRepository {
  constructor(
    @InjectModel(HelpChatGroup.name) private helpChatGroupModel: Model<HelpChatGroupDocument>
  ) { }

  @Cron('0 0 * * *')
  async deleteOldNotifications(): Promise<void> {
    const threeMonthsAgo = subMonths(new Date(), 12).toISOString();

    // Menghapus notifikasi yang lebih lama dari 3 bulan
    await this.helpChatGroupModel.deleteMany({
      createdAt: { $lt: threeMonthsAgo },
    });

    console.log('Deleted old HelpchatGroups older than 3 months');
  }

  async getDetail(id: string): Promise<HelpChatGroupDocument> {
    const pipeline: PipelineStage[] = [
      {
        $match: { _id: new Types.ObjectId(id) },
      }
    ];

    const [data] = await Promise.all([
      this.helpChatGroupModel.aggregate(pipeline).exec()
    ]);

    return data[0];
  }

  async dropCollection() {
    try {
      await this.helpChatGroupModel.collection.drop();
      console.log('Collection dropped successfully.');
    } catch (error) {
      console.error('Error dropping collection:', error);
    }
  }

  async getList(
    limit: number,
    skip: number,
    filter?: { [key: string]: any }
  ): Promise<{ data: HelpChatGroup[]; total: number; unreadTotal: number }> {
    const pipeline: PipelineStage[] = [
      { $match: filter },
      { $sort: { createdAt: -1 } }
    ];

    if (+limit) {
      pipeline.push(
        { $skip: +skip },
        { $limit: +limit }
      );
    }

    const queryCount = {
      ...filter
    }

    let unreadCount: any = {
      isRead: "0"
    }

    if (filter.type) {
      unreadCount = {
        ...unreadCount,
        type: filter.type
      }
    }

    const [data, countResult, countUnread] = await Promise.all([
      this.helpChatGroupModel.aggregate(pipeline).exec(),
      this.helpChatGroupModel.count(queryCount).exec(),
      this.helpChatGroupModel.count(unreadCount).exec()
    ]);

    const total = countResult;
    const unreadTotal = countUnread;

    return { data, total, unreadTotal };
  }

  async getListByUserId(userId: string): Promise<HelpChatGroup[]> {
    const result = await this.helpChatGroupModel.find({ userId }).sort({ "createdAt": -1 }).exec();

    return result
  }

  async getLatestChatByUserId(userId: string, type?: string): Promise<HelpChatGroupDocument> {
    const query: any = { userId };
    if (type) {
      query.type = type;
    }

    const result = await this.helpChatGroupModel
      .findOne(query)
      .sort({ createdAt: -1 })
      .exec();

    return result;
  }

  async create(helpChatGroup: HelpChatGroupDto): Promise<HelpChatGroupDocument> {
    const newHelpChatGroup = new this.helpChatGroupModel({
      ...helpChatGroup,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    });

    return newHelpChatGroup.save()
  }

  async readAll(userId: string, type: string): Promise<void> {
    const documentsToUpdate = await this.helpChatGroupModel.find({ userId, type }).exec();

    if (documentsToUpdate.length === 0) {
      return;
    }

    const bulkUpdateOperations = documentsToUpdate.map(doc => ({
      updateOne: {
        filter: { _id: doc._id },
        update: { isRead: "1" }
      }
    }))


    await this.helpChatGroupModel.bulkWrite(bulkUpdateOperations);
  }

  async update(helpChatGroupDto: UpdateHelpChatGroupDto, id: string): Promise<HelpChatGroupDocument> {
    const data = await this.helpChatGroupModel.findById(id).exec();

    if (!data) {
      throw new NotFoundException(`Tiket tidak ditemukan`);
    }

    const updatedDocument = await this.helpChatGroupModel.findByIdAndUpdate(id, {
      ...helpChatGroupDto,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }, { new: true })
      .exec();

    return updatedDocument
  }
}
