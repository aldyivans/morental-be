import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { NotificationAdmin, NotificationDocument } from "../../data/admin/notification/schemas/notification.schema";
import { NotificationAdminDto } from "src/data/admin/notification/dto/notification.dto";
import { PipelineStage } from "mongoose";
import { Cron } from "@nestjs/schedule";
import { subMonths } from "date-fns";

@Injectable()
export class NotificationAdminRepository {
  constructor(
    @InjectModel(NotificationAdmin.name) private notificationModel: Model<NotificationDocument>,
  ) { }

  async dropCollection() {
    try {
      await this.notificationModel.collection.drop();
      console.log('Collection dropped successfully.');
    } catch (error) {
      console.error('Error dropping collection:', error);
    }
  }

  @Cron('0 0 * * *')
  async deleteOldNotifications(): Promise<void> {
    const threeMonthsAgo = subMonths(new Date(), 3).toISOString();

    await this.notificationModel.deleteMany({
      createdAt: { $lt: threeMonthsAgo },
    });

    console.log('Deleted old admin notifications older than 3 months');
  }

  async create(notification: NotificationAdminDto): Promise<NotificationDocument> {
    const newNotification = new this.notificationModel(notification);

    return newNotification.save()
  }

  async findByRole(recipientRole: string): Promise<NotificationDocument[]> {
    const mods = await this.notificationModel.find({ recipientRole }).sort({ createdAt: "desc" }).limit(500);

    return mods
  }

  async find(
    titles?: string[],
    notTitle?: boolean,
    filter?: { [key: string]: any }
  ): Promise<NotificationDocument[]> {
    let query = {}

    if (titles?.length) {
      if (notTitle) {
        query = {
          ...query,
          "title": { $not: { $in: titles } }
        };
      } else {
        query = {
          ...query,
          "title": { $in: titles }
        };
      }
    }

    query = {
      ...filter,
      ...query
    }

    const pipeline: PipelineStage[] = [
      { $match: query },
      {
        $sort: { createdAt: -1 }
      },
      { $limit: 500 }
    ];

    const [data] = await Promise.all([
      this.notificationModel.aggregate(pipeline).exec()
    ]);

    return data;
  }

  // async findMigrateChatGroup(
  //   titles?: string[],
  //   notTitle?: boolean,
  //   filter?: { [key: string]: any }
  // ): Promise<NotificationDocument[]> {
  //   let query = {}

  //   if (titles?.length) {
  //     if (notTitle) {
  //       query = {
  //         ...query,
  //         "title": { $not: { $in: titles } }
  //       };
  //     } else {
  //       query = {
  //         ...query,
  //         "title": { $in: titles }
  //       };
  //     }
  //   }

  //   query = {
  //     ...filter,
  //     ...query
  //   }

  //   const pipeline: PipelineStage[] = [
  //     // { $match: query },
  //     {
  //       $match: {
  //         title: 'NEW_MESSAGE_HELP'
  //       }
  //     },
  //     {
  //       $group: {
  //         _id: '$claimId',
  //         latestChat: { $last: "$$ROOT" }
  //       }
  //     },
  //     // { $limit: 500 }
  //   ];

  //   const [data] = await Promise.all([
  //     this.notificationModel.aggregate(pipeline).exec()
  //   ]);

  //   // Step 2: Prepare bulk operations for inserting/updating Claims
  //   const bulkOperations = data.map(({ _id, latestChat }) => ({
  //     updateOne: {
  //       filter: { userId: _id }, // Use userId (recipientRole) to find existing Claim
  //       update: {
  //         $set: {
  //           createdAt: latestChat.createdAt,
  //           updatedAt: latestChat.updatedAt,
  //           latestChatId: latestChat._id, // Reference the latest chat ID
  //           isRead: latestChat.isRead,
  //           type: latestChat.title === 'NEW_MESSAGE_HELP' ? 'USER' : 'TICKET',
  //           claimId: latestChat.title !== 'NEW_MESSAGE_HELP' ? latestChat.claimId : null,
  //           userId: latestChat.title === 'NEW_MESSAGE_HELP' ? latestChat.claimId : null,
  //         }
  //       },
  //       upsert: true // Insert a new document if none exists for the userId
  //     }
  //   }));

  //   // Step 3: Perform the bulkWrite operation
  //   if (bulkOperations.length > 0) {
  //     await this.chatGroupModel.bulkWrite(bulkOperations);
  //   }

  //   return [];
  // }

  async read(id: string): Promise<NotificationDocument> {
    const newStatus = {
      $set: {
        'updatedAt': new Date().toISOString(),
        'isRead': "1"
      }
    };

    const updatedDocument = await this.notificationModel
      .findByIdAndUpdate(id, newStatus, { new: true })
      .exec();

    return updatedDocument;
  }

  async readAll(recipient: string, titles?: string[], notTitle?: boolean): Promise<void> {
    let query = {}

    if (titles?.length) {
      if (notTitle) {
        query = {
          ...query,
          "title": { $not: { $in: titles } }
        };
      } else {
        query = {
          ...query,
          "title": { $in: titles }
        };
      }
    }

    query = {
      recipient,
      ...query
    }

    const documentsToUpdate = await this.notificationModel.find(query).exec();

    if (documentsToUpdate.length === 0) {
      return;
    }

    const bulkUpdateOperations = documentsToUpdate.map(doc => ({
      updateOne: {
        filter: { _id: doc._id },
        update: { isRead: "1" }
      }
    }))

    await this.notificationModel.bulkWrite(bulkUpdateOperations);
  }
}
