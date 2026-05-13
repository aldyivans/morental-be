import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { Model, PipelineStage } from "mongoose";
import { Bank, BankDocument } from "../../data/user/bank/schemas/bank.schema";
import { BankDto } from "src/data/user/bank/dto/bank.dto";

@Injectable()
export class BankRepository {
  constructor(@InjectModel(Bank.name) private bankModel: Model<BankDocument>) { }

  async findById(owner: string): Promise<BankDocument[]> {
    const banks = await this.bankModel.find({ owner });

    return banks
  }

  async create(bank: BankDto): Promise<BankDocument> {
    const newBank = new this.bankModel({
      ...bank,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });

    return newBank.save()
  }

  async delete(id: string): Promise<BankDocument> {
    const bank = await this.bankModel.findById(id).exec();

    if (!bank) {
      throw new NotFoundException(`Bank tidak ditemukan`);
    }

    return this.bankModel.findOneAndDelete({ _id: id });
  }

  async update(userId: string, updateBankDto: BankDto): Promise<BankDocument> {
    const updatedDocument = await this.bankModel
      .findByIdAndUpdate(userId, { ...updateBankDto, updatedAt: new Date().toISOString() }, { new: true })
      .exec();

    return updatedDocument;
  }

  async getDetail(id: string): Promise<BankDocument> {
    const bank = await this.bankModel.findById(id).exec();

    return bank;
  }

  async getList(
    sortBy: string,
    limit: number,
    sortOrder: 'asc' | 'desc',
    skip: number
  ): Promise<{ data: BankDocument[]; total: number }> {
    const pipeline: PipelineStage[] = [];

    if (sortBy && sortOrder && limit) {
      pipeline.push(
        {
          $sort: {
            [sortBy]: sortOrder === 'asc' ? 1 : -1
          },
        },
      );
      if (+limit > 0) {
        pipeline.push(
          { $skip: +skip },
          { $limit: +limit },
        );
      }
    } else if (sortBy && sortOrder) {
      pipeline.push(
        {
          $sort: {
            [sortBy]: sortOrder === 'asc' ? 1 : -1
          },
        }
      );
    } else if (skip && limit) {
      pipeline.push(
        { $skip: +skip },
        { $limit: +limit }
      );
    } else {
      pipeline.push(
        {
          $sort: {
            createdAt: -1
          },
        }
      );
    }

    const [data, countResult] = await Promise.all([
      this.bankModel.aggregate(pipeline).exec(),
      this.bankModel.count().exec()
    ]);

    const total = countResult;

    return { data, total };
  }

  async countAll(): Promise<number> {
    return this.bankModel.countDocuments().exec();
  }
}
