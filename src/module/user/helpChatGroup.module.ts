import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { HelpChatGroup, HelpChatGroupSchema } from "../../data/user/helpChatGroup/schema";
import { HelpChatGroupService } from "../../services/user/helpChatGroup.service";
import { HelpChatGroupRepository } from "../../repositories/user/helpChatGroup.repository";
import { S3Service } from "../../services/s3.service";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: HelpChatGroup.name, schema: HelpChatGroupSchema },
      ]
    )
  ],
  providers: [
    HelpChatGroupService,
    HelpChatGroupRepository,
    S3Service
  ],
  exports: [
    HelpChatGroupService
  ]
})

export class HelpChatGroupModule { }
