import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { NotificationController } from "../../controllers/user/notification.controller";
import { Notification, NotificationSchema } from "../../data/user/notification/schemas/notification.schema";
import { NotificationService } from "../../services/user/notification.service";
import { NotificationRepository } from "../../repositories/user/notification.repository";
import { EmailService } from "../../services/user/email.service";
import { NotifSubscription, NotifSubscriptionSchema } from "../../data/user/notifSubscription/schema";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: Notification.name, schema: NotificationSchema },
        { name: NotifSubscription.name, schema: NotifSubscriptionSchema }
      ]
    )
  ],
  providers: [
    NotificationService,
    NotificationRepository,
    EmailService
  ],
  controllers: [
    NotificationController
  ],
  exports: [
    NotificationService
  ]
})

export class NotificationModule { }
