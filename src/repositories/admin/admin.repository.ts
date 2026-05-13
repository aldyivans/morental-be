import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import { FilterQuery, Model, PipelineStage } from "mongoose";
import { UpdateAdminDto } from "../../data/admin/admin/dto/update-admin.dto";
import { AdminOTP, AdminOTPDocument } from "../../data/admin/admin/schemas/adminOtp.schema";
import { Admin, AdminDocument } from "../../data/admin/admin/schemas/admin.schema";
import { OtpDto } from "../../data/admin/admin/dto/otp.dto";
import { pipeline } from "stream";

@Injectable()
export class AdminRepository {
  constructor(
    @InjectModel(Admin.name) private adminModel: Model<AdminDocument>,
    @InjectModel(AdminOTP.name) private readonly adminOTPModel: Model<AdminOTPDocument>
  ) { }

  async createOTP(otpDto: OtpDto): Promise<AdminOTP> {
    const adminOTP = new this.adminOTPModel(otpDto);
    return adminOTP.save();
  }

  async getAdmin(adminFilterQuery: FilterQuery<Admin>): Promise<AdminDocument> {
    const admin = await this.adminModel.findOne(adminFilterQuery);
    return admin;
  }

  async findOTPByEmail(email: string): Promise<AdminOTP | null> {
    return this.adminOTPModel.findOne({ email }).exec();
  }

  async findByRole(role: string): Promise<AdminDocument[]> {
    const admins = await this.adminModel.find({ role, receiveNotification: true }).exec();

    return admins
  }

  async deleteOtp(email: string): Promise<any> {
    const result = await this.adminOTPModel.deleteOne({ email, otp: { $ne: null } });

    return result
  }

  async findOne(adminFilterQuery: FilterQuery<Admin>): Promise<AdminDocument> {
    const admin = await this.adminModel.findOne(adminFilterQuery);
    return admin;
  }

  async findById(adminId: string): Promise<AdminDocument> {
    const admin = await this.adminModel.findById(adminId);
    return admin
  }

  async create(admin: Admin): Promise<AdminDocument> {
    const newAdmin = new this.adminModel(admin);
    return newAdmin.save()
  }

  async getList(
    sortBy: string,
    limit: number,
    sortOrder: 'asc' | 'desc',
    skip: number,
    filter?: { [key: string]: any }
  ): Promise<{ data: AdminDocument[]; total: number }> {
    const pipeline: PipelineStage[] = []

    if (Object.keys(filter).length) {
      pipeline.push({
        $match: filter
      })
    }

    const countPipeline = [...pipeline, { $count: 'total' }];

    if (sortBy && sortOrder && limit) {
      pipeline.push(
        {
          $sort: {
            [sortBy]: sortOrder === 'asc' ? 1 : -1
          },
        },
        { $skip: +skip },
        { $limit: +limit },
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
      this.adminModel.aggregate(pipeline).exec(),
      this.adminModel.aggregate(countPipeline).exec()
    ]);

    const total = countResult.length > 0 ? countResult[0].total : 0;

    return { data, total };
  }

  async countAll(): Promise<number> {
    return this.adminModel.countDocuments().exec();
  }

  async update(adminId: string, updateAdminDto: UpdateAdminDto): Promise<Admin> {
    const updatedDocument = await this.adminModel
      .findByIdAndUpdate(adminId, { ...updateAdminDto, updatedAt: new Date().toISOString() }, { new: true })
      .exec();

    return updatedDocument;
  }

  async delete(id: string): Promise<Admin> {
    const mod = await this.adminModel.findById(id).exec();

    if (!mod) {
      throw new NotFoundException(`Sparepart tidak ditemukan`);
    }

    return this.adminModel.findOneAndDelete({ _id: id });
  }

  async updatePassword(adminId: string, password: string): Promise<Admin> {
    const updatedDocument = await this.adminModel
      .findByIdAndUpdate(adminId, { password, updatedAt: new Date().toISOString() }, { new: true })
      .exec();

    return updatedDocument;
  }
}
