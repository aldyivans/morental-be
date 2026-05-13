import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { Notification, NotificationDocument } from "../../data/user/notification/schemas/notification.schema";
import { NotificationDto } from "../../data/user/notification/dto/notification.dto";
import { PipelineStage } from "mongoose";
import { subMonths } from "date-fns";
import { Cron } from "@nestjs/schedule";
import { NotifSubscriptionDto } from "../../data/user/notifSubscription/dto";
import { NotifSubscription, NotifSubscriptionDocument } from "../../data/user/notifSubscription/schema";

@Injectable()
export class NotificationRepository {
  constructor(
    @InjectModel(Notification.name) private notificationModel: Model<NotificationDocument>,
    @InjectModel(NotifSubscription.name) private notifSubscriptionModel: Model<NotifSubscriptionDocument>
  ) { }

  async create(notification: NotificationDto): Promise<NotificationDocument> {
    const newNotification = new this.notificationModel(notification);

    return newNotification.save()
  }

  async pushSubscription(subscriptionDto: NotifSubscriptionDto) {
    const newNotification = new this.notifSubscriptionModel(subscriptionDto);

    return newNotification.save()
  }

  async deleteSubscription(subscription: any) {
    this.notifSubscriptionModel.deleteOne({ endpoint: subscription.endpoint });
  }

  async find(filter?: { [key: string]: any }) {
    const existingSubscription = await this.notifSubscriptionModel.find(filter);

    return existingSubscription
  }

  @Cron('0 0 * * *')
  async deleteOldNotifications(): Promise<void> {
    const threeMonthsAgo = subMonths(new Date(), 3).toISOString();

    // Menghapus notifikasi yang lebih lama dari 3 bulan
    await this.notificationModel.deleteMany({
      createdAt: { $lt: threeMonthsAgo },
    });

    console.log('Deleted old notifications older than 3 months');
  }

  // @Cron('*/5 * * * *')
  // async rollbackAutoCancelledClaims() {
  //   const notifications = await this.notificationModel.deleteMany({
  //     title: "CANCELLED",
  //     createdAt: {
  //       $gte: "2025-04-07T00:00:00Z",
  //       $lt: "2025-04-07T00:05:00Z",
  //     }
  //   });

  //   console.log(notifications);
  // }

  async findByUserId(
    userId: string,
    titles?: string[],
    notTitle?: boolean
  ): Promise<NotificationDocument[]> {
    let query = {}

    if (titles?.length) {
      if (notTitle) {
        query = {
          ...query,
          title: { $not: { $in: titles } }
        };
      } else {
        query = {
          ...query,
          title: { $in: titles }
        };
      }
    }

    const pipeline: PipelineStage[] = [
      {
        $match: {
          recipient: userId
        }
      },
      {
        $match: query
      },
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

  async readAll(recipient: string): Promise<void> {
    const documentsToUpdate = await this.notificationModel.find({ $or: [{ recipient }, { recipient: "USER" }] }).exec();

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
