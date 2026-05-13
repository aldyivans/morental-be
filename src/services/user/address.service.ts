import { Injectable } from '@nestjs/common';
import { Address, AddressDocument } from '../../data/user/address/schemas/address.schema';
import { AddressRepository } from '../../repositories/user/address.repository';
import { AddressDto } from '../../data/user/address/dto/address.dto';
import { FilterQuery } from 'mongoose';
import { CreateAddressDto } from 'src/data/user/address/dto/create-address.dto';

@Injectable()
export class AddressService {
  constructor(private readonly addressRepository: AddressRepository) { }

  async getListById(ownerId: string): Promise<AddressDocument[]> {
    return this.addressRepository.findById(ownerId)
  }

  // async findUnfinisedById(ownerId: string): Promise<boolean> {
  //   return this.addressRepository.findUnfinisedById(ownerId)
  // }

  async createAddress(addressDto: CreateAddressDto): Promise<AddressDocument> {
    const payload = {
      ...addressDto
    }
    return this.addressRepository.create(payload)
  }

  async update(id: string, updateAddressDto: AddressDto): Promise<AddressDocument> {
    return this.addressRepository.update(id, updateAddressDto);
  }

  async delete(id: string): Promise<AddressDocument> {
    return this.addressRepository.delete(id)
  }

  async getDetail(id: string): Promise<AddressDocument> {
    return this.addressRepository.getDetail(id)
  }
}
