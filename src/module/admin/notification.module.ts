import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { NotificationAdminController } from "../../controllers/admin/notification.controller";
import { NotificationAdmin, NotificationSchema } from "../../data/admin/notification/schemas/notification.schema";
import { NotificationAdminRepository } from "../../repositories/admin/notification.repository";
import { NotificationAdminService } from "../../services/admin/notification.service";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: NotificationAdmin.name, schema: NotificationSchema }
      ]
    )
  ],
  providers: [
    NotificationAdminService,
    NotificationAdminRepository
  ],
  controllers: [
    NotificationAdminController
  ],
  exports: [
    NotificationAdminService
  ]
})

export class NotificationAdminModule { }
