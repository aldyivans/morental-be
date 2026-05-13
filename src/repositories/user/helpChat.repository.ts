import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, PipelineStage, Types } from "mongoose";
import { HelpChat, HelpChatDocument } from "../../data/user/helpChat/schemas/helpChat.schema";
import { HelpChatDto } from "../../data/user/helpChat/dto/helpChat.dto";
import { Cron } from "@nestjs/schedule";
import { subMonths } from "date-fns";
import { HelpChatGroup, HelpChatGroupDocument } from "../../data/user/helpChatGroup/schema";

@Injectable()
export class HelpChatRepository {
  constructor(
    @InjectModel(HelpChat.name) private helpChatModel: Model<HelpChatDocument>,
    @InjectModel(HelpChatGroup.name) private helpChatGroupModel: Model<HelpChatGroupDocument>
  ) { }

  @Cron('0 0 * * *')
  async deleteOldNotifications(): Promise<void> {
    const threeMonthsAgo = subMonths(new Date(), 12).toISOString();

    // Menghapus notifikasi yang lebih lama dari 3 bulan
    await this.helpChatModel.deleteMany({
      createdAt: { $lt: threeMonthsAgo },
    });

    console.log('Deleted old Helpchats older than 3 months');
  }

  async getDetail(id: string): Promise<HelpChatDocument> {
    const pipeline: PipelineStage[] = [
      {
        $match: { _id: new Types.ObjectId(id) },
      },
      { $set: { user: { $toObjectId: "$user" } } },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' }
    ];

    const [data] = await Promise.all([
      this.helpChatModel.aggregate(pipeline).exec()
    ]);

    return data[0];
  }

  async dropCollection() {
    try {
      await this.helpChatModel.collection.drop();
      console.log('Collection dropped successfully.');
    } catch (error) {
      console.error('Error dropping collection:', error);
    }
  }

  async getList(
    limit: number,
    skip: number,
    sortBy: string,
    sortOrder: 'asc' | 'desc',
    search?: string,
    filter?: { [key: string]: any }
  ): Promise<{ data: HelpChat[]; total: number; totalUnread: number; }> {
    let query = {};
    let orFilters = [];

    if (search) {
      const searchFilters = search.split(',');

      orFilters = searchFilters.map(filter => {
        const [field, value] = filter.split('|');
        const regexValue = value.trim();
        return { [field]: { $regex: regexValue, $options: 'i' } };
      });

      if (query?.["$or"]?.length) {
        query = {
          ...query,
          $or: [
            ...query["$or"],
            ...orFilters
          ]
        }
      } else {
        query = {
          ...query,
          $or: [
            ...orFilters
          ]
        }
      }
    }

    query = {
      ...filter,
      ...query
    }

    const pipeline: PipelineStage[] = [
      { $match: query },
      { $set: { user: { $toObjectId: "$user" } } },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' }
    ];

    if (orFilters.length) {
      pipeline.push(
        {
          $match: {
            $or: [...orFilters]
          }
        }
      )
    }

    const queryCount = filter;
    const queryUnread = {
      ...filter,
      isRead: "0"
    };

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
            createdAt: 1
          },
        }
      );
    }

    const [data, countResult, totalUnread] = await Promise.all([
      this.helpChatModel.aggregate(pipeline).exec(),
      this.helpChatModel.count(queryCount).exec(),
      this.helpChatModel.count(queryUnread).exec()
    ]);

    const total = countResult;

    return { data, total, totalUnread };
  }

  async getListGroup(
    limit: number,
    skip: number,
    filter?: { [key: string]: any }
  ): Promise<{ data: HelpChat[]; total: number; unreadTotal: number; }> {
    const pipeline: PipelineStage[] = [
      {
        $match: filter
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: { user: "$user" },
          latestChat: { $first: "$$ROOT" }
        }
      },
      {
        $replaceRoot: { newRoot: "$latestChat" }
      },
      { $sort: { createdAt: -1 } },
      { $set: { user: { $toObjectId: "$user" } } },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' }
    ];

    const pipelineAll: PipelineStage[] = [
      {
        $match: {
          $or: [
            { isTemplate: { $exists: false } },
            { isTemplate: false }
          ]
        }
      },
      { $sort: { createdAt: -1 } },
      {
        $group: {
          _id: { user: "$user" },
          latestChat: { $first: "$$ROOT" }
        }
      },
      {
        $replaceRoot: { newRoot: "$latestChat" }
      },
      { $sort: { createdAt: -1 } },
      { $set: { user: { $toObjectId: "$user" } } },
      {
        $lookup: {
          from: 'users',
          localField: 'user',
          foreignField: '_id',
          as: 'user'
        }
      },
      { $unwind: '$user' }
    ];

    if (+limit) {
      pipeline.push(
        { $skip: +skip },
        { $limit: +limit }
      );
    }

    const queryCount: PipelineStage[] = [
      {
        $match: filter
      },
      {
        $group: {
          _id: { user: "$user" },
        }
      },
      { $count: "totalGroups" }
    ];

    const unreadCount: PipelineStage[] = [
      {
        $match: {
          isRead: "0"
        }
      },
      {
        $group: {
          _id: { user: "$user" },
        }
      },
      { $count: "totalGroups" }
    ];

    const [data, allData, countResult, countUnread] = await Promise.all([
      this.helpChatModel.aggregate(pipeline).exec(),
      this.helpChatModel.aggregate(pipelineAll).exec(),
      this.helpChatModel.aggregate(queryCount).exec(),
      this.helpChatModel.aggregate(unreadCount).exec()
    ]);

    const total = countResult.length > 0 ? countResult[0].totalGroups : 0;
    const unreadTotal = countUnread.length > 0 ? countUnread[0].totalGroups : 0;

    const bulkUpsertOperations = allData.map(doc => ({
      updateOne: {
        filter: { userId: doc.user._id },
        update: {
          $set: {
            createdAt: doc.createdAt,
            type: doc.type,
            message: doc.message,
            user: {
              _id: doc.user._id.toString(),
              fullname: doc.user.fullname,
              email: doc.user.email,
              phoneNumber: doc.user.phoneNumber,
              country: doc.user.country,
              imageUrl: doc.user.imageUrl,
            },
            userId: doc.user._id.toString(),
            isRead: doc.isRead,
            isPinned: "0",
            isActive: doc.isActive
          }
        },
        upsert: true
      }
    }));

    await this.helpChatGroupModel.bulkWrite(bulkUpsertOperations);

    return { data, total, unreadTotal };
  }

  async getUnread(
    filter?: { [key: string]: any }
  ): Promise<{ unreadTotal: number; }> {
    const unreadCount: PipelineStage[] = [
      {
        $match: {
          ...filter,
          isRead: "0"
        }
      },
      {
        $group: {
          _id: { user: "$user" },
        }
      },
      { $count: "totalGroups" }
    ];

    const [countUnread] = await Promise.all([
      this.helpChatModel.aggregate(unreadCount).exec()
    ]);

    const unreadTotal = countUnread.length > 0 ? countUnread[0].totalGroups : 0;

    return { unreadTotal };
  }

  async getListByUserId(userId: string): Promise<HelpChat[]> {
    const result = await this.helpChatModel.find({ user: userId }).sort({ "createdAt": -1 }).exec();

    return result
  }

  async create(helpChat: HelpChatDto): Promise<HelpChatDocument> {
    const newHelpChat = new this.helpChatModel({ createdAt: new Date().toISOString(), ...helpChat });

    const savedHelpChat = await newHelpChat.save();
    const rawData = (savedHelpChat as any)._doc;
    return rawData
  }

  async readAll(user: string, type: string): Promise<void> {
    const documentsToUpdate = await this.helpChatModel.find({ user, type, isRead: "0" }).exec();

    if (documentsToUpdate.length === 0) {
      return;
    }

    const bulkUpdateOperations = documentsToUpdate.map(doc => ({
      updateOne: {
        filter: { _id: doc._id },
        update: { isRead: "1" }
      }
    }))

    await this.helpChatModel.bulkWrite(bulkUpdateOperations);
  }

  async endChat(userId: string): Promise<void> {
    const documentsToUpdate = await this.helpChatModel.find({ user: userId, isActive: "1" }).exec();

    if (documentsToUpdate.length === 0) {
      return;
    }

    const bulkUpdateOperations = documentsToUpdate.map(doc => ({
      updateOne: {
        filter: { _id: doc._id },
        update: { isActive: "0" }
      }
    }))

    await this.helpChatModel.bulkWrite(bulkUpdateOperations);
  }

  async update(helpChatDto: HelpChatDto, id: string): Promise<HelpChatDocument> {
    const data = await this.helpChatModel.findById(id).exec();

    if (!data) {
      throw new NotFoundException(`Data tidak ditemukan`);
    }

    const updatedDocument = await this.helpChatModel.findByIdAndUpdate(id, {
      ...helpChatDto,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    }, { new: true })
      .exec();

    return updatedDocument
  }

  async deleteById(id: string) {
    const result = await this.helpChatModel.findByIdAndDelete(id);

    if (!result) {
      throw new NotFoundException(`Data dengan ID ${id} tidak ditemukan`);
    }
  }

  async findById(id: string): Promise<HelpChatDocument> {
    const data = await this.helpChatModel.findById(id).exec();
    if (!data) {
      throw new NotFoundException(`Data dengan ID ${id} tidak ditemukan`);
    }
    return data;
  }
}
