import { Injectable } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model } from "mongoose";
import { InternalConfig, InternalConfigDocument } from "../../data/admin/internalConfig/schema";
import { InternalConfigDto } from "../../data/admin/internalConfig/dto";

@Injectable()
export class InternalConfigRepository {
  constructor(
    @InjectModel(InternalConfig.name) private internalConfigModel: Model<InternalConfigDocument>
  ) { }

  async findById(id: string): Promise<InternalConfigDocument> {
    const internalConfig = await this.internalConfigModel.findById(id).exec();

    return internalConfig
  }

  async find(): Promise<InternalConfigDocument> {
    const internalConfig = await this.internalConfigModel.find().exec();

    return internalConfig[0]
  }

  async create(internalConfigDto: InternalConfigDto): Promise<InternalConfigDocument> {
    const internalConfig = new this.internalConfigModel(internalConfigDto);

    return internalConfig.save()
  }

  async update(id: string, updateInternalConfigDto: InternalConfigDto): Promise<InternalConfig> {
    const updatedDocument = await this.internalConfigModel
      .findByIdAndUpdate(id, { ...updateInternalConfigDto, updatedAt: new Date().toISOString() }, { new: true })
      .exec();

    return updatedDocument;
  }

  async getDetail(id: string): Promise<InternalConfigDocument> {
    const sparepart = await this.internalConfigModel.findById(id).exec();

    return sparepart;
  }
}
