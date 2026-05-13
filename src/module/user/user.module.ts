import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { UserController } from "../../controllers/user/user.controller";
import { UserRepository } from "../../repositories/user/user.repository";
import { AuthService } from "../../services/user/auth.service";
import { User, UserSchema } from "../../data/user/user/schemas/user.schema";
import { UserService } from "../../services/user/user.service";
import { JwtService } from "@nestjs/jwt";
import { UserOTP, UserOTPSchema } from "../../data/user/user/schemas/userOtp.schema";

import { ConfigService } from '@nestjs/config';
import { EmailService } from "../../services/user/email.service";
import { ResetPassword, ResetPasswordSchema } from "../../data/user/user/schemas/resetPassword.schema";
import { S3Service } from "../../services/s3.service";
import { SocketGateway } from "../../socket.gateway";
import { NotificationModule } from "./notification.module";
import { BannerService } from "../../services/user/banner.service";
import { Banner, BannerSchema } from "../../data/user/banner/schemas/banner.schema";
import { BannerRepository } from "../../repositories/user/banner.repository";
import { AddressModule } from "./address.module";
import { NotificationAdminModule } from "../admin/notification.module";
import { AdminModule } from "../admin/admin.module";
import { AnnouncementService } from "../../services/user/announcement.service";
import { AnnouncementRepository } from "../../repositories/user/announcement.repository";
import { Announcement, AnnouncementSchema } from "../../data/user/announcement/schemas/announcement.schema";
import { AdminUserController } from "../../controllers/admin/user.controller";
import { SearchIndexModule } from "../admin/search_index.module";
import { AnalyticsModule } from "./analytics.module";

@Module({
  imports: [
    AnalyticsModule,
    AdminModule,
    AddressModule,
    NotificationModule,
    NotificationAdminModule,
    SearchIndexModule,
    MongooseModule.forFeature(
      [
        { name: User.name, schema: UserSchema },
        { name: UserOTP.name, schema: UserOTPSchema },
        { name: ResetPassword.name, schema: ResetPasswordSchema },
        { name: Banner.name, schema: BannerSchema },
        { name: Announcement.name, schema: AnnouncementSchema }
      ]
    )
  ],
  providers: [
    UserService,
    UserRepository,
    BannerService,
    AnnouncementService,
    BannerRepository,
    AnnouncementRepository,
    AuthService,
    JwtService,
    ConfigService,
    S3Service,
    EmailService,
    SocketGateway,
  ],
  controllers: [
    UserController,
    AdminUserController
  ],
  exports: [
    UserService,
    UserRepository,
    BannerService,
    AnnouncementService,
    BannerRepository,
    AnnouncementRepository,
    AuthService,
    JwtService,
    ConfigService,
    S3Service,
    EmailService,
    SocketGateway
  ]
})

export class UserModule { }
