import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { WinstonModule, utilities as nestWinstonModuleUtilities } from 'nest-winston';
import * as winston from 'winston';
import { AppService } from './app.service';
import { AppController } from './app.controller';
import { UserModule } from './module/user/user.module';
import { AuthModule } from './module/user/auth.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MulterModule } from '@nestjs/platform-express';
import { AdminModule } from './module/admin/admin.module';
import { AuthAdminModule } from './module/admin/auth.module';
import { NotificationAdminModule } from './module/admin/notification.module';
import { NotificationModule } from './module/user/notification.module';
import { SocketGateway } from './socket.gateway';
import { BankModule } from './module/user/bank.module';
import { ScheduleModule } from '@nestjs/schedule';
import { AddressModule } from './module/user/address.module';
import { HelpChatModule } from './module/user/helpChat.module';
import { AnnouncementModule } from './module/user/announcement.module';
import { SearchIndexModule } from './module/admin/search_index.module';
import { AnalyticsModule } from './module/user/analytics.module';
import { validate } from './config/env.validation';

@Module({
  imports: [
    WinstonModule.forRoot({
      transports: [
        new winston.transports.Console({
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.ms(),
            nestWinstonModuleUtilities.format.nestLike('VapezooBackend', {
              colors: true,
              appName: true,
            }),
          ),
        }),
        new winston.transports.File({
          filename: 'application.log',
          format: winston.format.combine(
            winston.format.timestamp(),
            winston.format.json(),
          ),
        }),
      ],
    }),
    ScheduleModule.forRoot(),
    MulterModule.register(),
    ConfigModule.forRoot({
      isGlobal: true,
      validate,
    }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGODB_URI')
      }),
      inject: [ConfigService],
    }),
    UserModule,
    AuthModule,
    NotificationModule,
    BankModule,
    AddressModule,
    HelpChatModule,
    AnnouncementModule,
    AdminModule,
    AuthAdminModule,
    NotificationAdminModule,
    AnalyticsModule,
    SearchIndexModule
  ],
  controllers: [
    AppController
  ],
  providers: [
    AppService,
    SocketGateway
  ]
})

export class AppModule { }
