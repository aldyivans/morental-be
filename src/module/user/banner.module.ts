import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { BannerController } from "../../controllers/user/banner.controller";
import { Banner, BannerSchema } from "../../data/user/banner/schemas/banner.schema";
import { BannerRepository } from "../../repositories/user/banner.repository";
import { BannerService } from "../../services/user/banner.service";
import { S3Service } from "../../services/s3.service";
import { AdminBannerController } from "src/controllers/admin/banner.controller";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: Banner.name, schema: BannerSchema }
      ]
    )
  ],
  providers: [
    S3Service,
    BannerService,
    BannerRepository
  ],
  controllers: [
    BannerController,
    AdminBannerController
  ],
  exports: [
    BannerService
  ]
})

export class BannerModule { }
