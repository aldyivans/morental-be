import { Module } from "@nestjs/common";
import { MongooseModule } from "@nestjs/mongoose";
import { Address, AddressSchema } from "../../data/user/address/schemas/address.schema";
import { AddressService } from "../../services/user/address.service";
import { AddressRepository } from "../../repositories/user/address.repository";
import { AddressController } from "../../controllers/user/address.controller";
import { AdminAddressController } from "../../controllers/admin/address.controller";

@Module({
  imports: [
    MongooseModule.forFeature(
      [
        { name: Address.name, schema: AddressSchema }
      ]
    )
  ],
  providers: [
    AddressService,
    AddressRepository
  ],
  controllers: [
    AddressController,
    AdminAddressController
  ],
  exports: [
    AddressService
  ]
})

export class AddressModule { }
