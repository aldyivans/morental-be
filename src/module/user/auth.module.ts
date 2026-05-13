import { Module } from '@nestjs/common';
import { PassportModule } from '@nestjs/passport';
import { JwtService } from '@nestjs/jwt';
import { UserModule } from './user.module';
import { AuthService } from '../../services/user/auth.service';
import { RefreshTokenStrategy } from '../../strategies/user/refreshToken.strategy';
import { AuthController } from '../../controllers/user/auth.controller';
import { SessionSerializer } from '../../utils/user/session.serializer';
import { MongooseModule } from '@nestjs/mongoose';
import { Notification, NotificationSchema } from 'src/data/user/notification/schemas/notification.schema';
import { Banner, BannerSchema } from 'src/data/user/banner/schemas/banner.schema';
import { BannerService } from 'src/services/user/banner.service';
import { BannerRepository } from 'src/repositories/user/banner.repository';
import { NotificationModule } from './notification.module';
import { NotificationAdminModule } from '../admin/notification.module';
import { AnnouncementRepository } from 'src/repositories/user/announcement.repository';
import { AnnouncementService } from 'src/services/user/announcement.service';
import { Announcement, AnnouncementSchema } from 'src/data/user/announcement/schemas/announcement.schema';
import { AccessTokenStrategy } from 'src/strategies/user/accessToken.strategy';
import { AdminModule } from '../admin/admin.module';
import { SearchIndexModule } from "../admin/search_index.module";

@Module({
  imports: [
    AdminModule,
    UserModule,
    PassportModule,
    NotificationModule,
    NotificationAdminModule,
    SearchIndexModule,
    MongooseModule.forFeature(
      [
        { name: Banner.name, schema: BannerSchema },
        { name: Announcement.name, schema: AnnouncementSchema },
        { name: Notification.name, schema: NotificationSchema }
      ]
    )
  ],
  controllers: [
    AuthController
  ],
  providers: [
    BannerService,
    BannerRepository,
    AnnouncementService,
    AnnouncementRepository,
    AuthService,
    JwtService,
    AccessTokenStrategy,
    RefreshTokenStrategy,
    SessionSerializer
  ],
  exports: [AuthService],
})
export class AuthModule { }
