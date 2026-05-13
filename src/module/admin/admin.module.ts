import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { AdminController } from "../../controllers/admin/admin.controller";
import { AdminRepository } from "../../repositories/admin/admin.repository";
import { AuthService } from "../../services/admin/auth.service";
import { Admin, AdminSchema } from "../../data/admin/admin/schemas/admin.schema";
import { AdminService } from "../../services/admin/admin.service";
import { JwtService } from "@nestjs/jwt";
import { AdminOTP, AdminOTPSchema } from "../../data/admin/admin/schemas/adminOtp.schema";

import { ConfigService } from '@nestjs/config';
import { S3Service } from "../../services/s3.service";
import { EmailService } from "src/services/user/email.service";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: Admin.name, schema: AdminSchema },
        { name: AdminOTP.name, schema: AdminOTPSchema }
      ]
    )
  ],
  providers: [
    AdminService,
    AdminRepository,
    AuthService,
    JwtService,
    ConfigService,
    S3Service,
    EmailService
  ],
  controllers: [
    AdminController
  ],
  exports: [
    AdminService,
    AuthService
  ]
})

export class AdminModule { }
