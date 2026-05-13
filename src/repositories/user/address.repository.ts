import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model } from "mongoose";
import { Address, AddressDocument } from "../../data/user/address/schemas/address.schema";
import { AddressDto } from "src/data/user/address/dto/address.dto";
import { CreateAddressDto } from "src/data/user/address/dto/create-address.dto";

@Injectable()
export class AddressRepository {
  constructor(@InjectModel(Address.name) private addressModel: Model<AddressDocument>) { }

  async getAddress(addressFilterQuery: FilterQuery<Address>): Promise<Address> {
    const address = await this.addressModel.findOne(addressFilterQuery);
    return address;
  }

  async getDetail(id: string): Promise<AddressDocument> {
    const address = await this.addressModel.findById(id).exec();

    return address;
  }

  async findById(owner: string): Promise<AddressDocument[]> {
    const addresses = await this.addressModel
      .find({ owner })

    return addresses;
  }

  async findUnfinisedById(owner: string): Promise<boolean> {
    const requiredFields = [
      'recipientName',
      'phoneNumber',
      'fullAddress',
      'province',
      'city',
      'zipCode',
      'note',
      'addressLabel'
    ];


    const addresses = await this.addressModel.find({
      owner,
      $or: requiredFields.map(field => ({
        $or: [
          { [field]: { $exists: false } },
          { [field]: { $in: [null, '', undefined] } }
        ]
      }))
    });

    return Boolean(addresses.length);
  }

  async delete(id: string): Promise<AddressDocument> {
    const address = await this.addressModel.findById(id).exec();

    if (!address) {
      throw new NotFoundException(`Alamat tidak ditemukan`);
    }

    return this.addressModel.findOneAndDelete({ _id: id });
  }

  async update(id: string, updateAddressDto: AddressDto): Promise<AddressDocument> {
    return this.addressModel.findByIdAndUpdate(id, updateAddressDto, { new: true }).exec();
  }

  async create(address: CreateAddressDto): Promise<AddressDocument> {
    const newAddress = new this.addressModel({
      ...address,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return newAddress.save();
  }
}
