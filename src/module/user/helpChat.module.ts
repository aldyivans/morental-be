import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { HelpChat, HelpChatSchema } from "../../data/user/helpChat/schemas/helpChat.schema";
import { HelpChatController } from "../../controllers/user/helpChat.controller";
import { HelpChatService } from "../../services/user/helpChat.service";
import { HelpChatRepository } from "../../repositories/user/helpChat.repository";
import { NotificationAdminModule } from "../admin/notification.module";
import { NotificationModule } from "./notification.module";
import { UserModule } from "./user.module";
import { S3Service } from "../../services/s3.service";
import { AdminHelpChatController } from "../../controllers/admin/helpChat.controller";
import { HelpChatGroupModule } from "./helpChatGroup.module";
import { HelpChatGroup, HelpChatGroupSchema } from "../../data/user/helpChatGroup/schema";
import { AdminModule } from "../admin/admin.module";
import { AnalyticsModule } from "./analytics.module";
import { InternalConfigModule } from "../admin/internalConfig.module";

@Module({
  imports: [
    AnalyticsModule,
    InternalConfigModule,
    UserModule,
    NotificationAdminModule,
    NotificationModule,
    HelpChatGroupModule,
    AdminModule,
    MongooseModule.forFeature(
      [
        { name: HelpChat.name, schema: HelpChatSchema },
        { name: HelpChatGroup.name, schema: HelpChatGroupSchema },
      ]
    )
  ],
  providers: [
    HelpChatService,
    HelpChatRepository,
    S3Service
  ],
  controllers: [
    HelpChatController,
    AdminHelpChatController
  ],
  exports: [
    HelpChatService
  ]
})

export class HelpChatModule { }
