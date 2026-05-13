import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { BankController } from "../../controllers/user/bank.controller";
import { Bank, BankSchema } from "../../data/user/bank/schemas/bank.schema";
import { BankRepository } from "../../repositories/user/bank.repository";
import { BankService } from "../../services/user/bank.service";
import { S3Service } from "../../services/s3.service";
import { AdminBankController } from "src/controllers/admin/bank.controller";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: Bank.name, schema: BankSchema }
      ]
    )
  ],
  providers: [
    S3Service,
    BankService,
    BankRepository
  ],
  controllers: [
    BankController,
    AdminBankController
  ],
  exports: [
    BankService
  ]
})

export class BankModule { }
