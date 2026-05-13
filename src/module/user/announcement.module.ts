import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { AdminAnnouncementController } from "../../controllers/admin/announcement.controller";
import { AnnouncementRepository } from "../../repositories/user/announcement.repository";
import { Announcement, AnnouncementSchema } from "../../data/user/announcement/schemas/announcement.schema";
import { AnnouncementService } from "../../services/user/announcement.service";
import { S3Service } from "../../services/s3.service";
import { NotificationModule } from "./notification.module";
import { UserModule } from "./user.module";
import { AnnouncementController } from "../../controllers/user/announcement.controller";

@Module({
  imports: [
    UserModule,
    NotificationModule,
    MongooseModule.forFeature(
      [
        { name: Announcement.name, schema: AnnouncementSchema }
      ]
    )
  ],
  providers: [
    AnnouncementService,
    AnnouncementRepository,
    S3Service
  ],
  controllers: [
    AdminAnnouncementController,
    AnnouncementController
  ],
  exports: [
    AnnouncementService
  ]
})

export class AnnouncementModule { }
