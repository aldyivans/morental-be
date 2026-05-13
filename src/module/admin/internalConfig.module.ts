import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { AdminInternalConfigController } from "../../controllers/admin/internalConfig.controller";
import { InternalConfig, InternalConfigSchema } from "../../data/admin/internalConfig/schema";
import { InternalConfigRepository } from "../../repositories/admin/internalConfig.repository";
import { InternalConfigService } from "../../services/admin/internalConfig.service";
import { S3Service } from "../../services/s3.service";
import { InternalConfigController } from "../../controllers/user/internalConfig.controller";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: InternalConfig.name, schema: InternalConfigSchema }
      ]
    )
  ],
  providers: [
    S3Service,
    InternalConfigService,
    InternalConfigRepository
  ],
  controllers: [
    AdminInternalConfigController,
    InternalConfigController
  ],
  exports: [
    InternalConfigService,
    InternalConfigRepository
  ]
})

export class InternalConfigModule { }
