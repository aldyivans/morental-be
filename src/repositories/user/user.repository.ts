import { Injectable, NotFoundException } from "@nestjs/common";
import { InjectModel } from "@nestjs/mongoose";
import mongoose, { FilterQuery, Model, PipelineStage, Types } from "mongoose";
import { UpdateUserDto } from "../../data/user/user/dto/update-user.dto";
import { UserOTP, UserOTPDocument } from "../../data/user/user/schemas/userOtp.schema";
import { User, UserDocument } from "../../data/user/user/schemas/user.schema";
import { ResetPasswordDto } from "../../data/user/user/dto/resetPassword.dto";
import { ResetPassword, ResetPasswordDocument } from "../../data/user/user/schemas/resetPassword.schema";
import { OtpDto } from "../../data/user/user/dto/otp.dto";
import { UserDto } from "../../data/user/user/dto/user.dto";
import { NotificationSettingsDto } from "../../data/user/user/dto/notification-settings.dto";
import { normalizePhoneNumber } from "../../utils/helper/normalizePhoneNumber";
import { RegisterDto } from "src/data/user/user/dto/register.dto";

@Injectable()
export class UserRepository {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(UserOTP.name) private readonly userOTPModel: Model<UserOTPDocument>,
    @InjectModel(ResetPassword.name) private readonly resetPasswordModel: Model<ResetPasswordDocument>
  ) { }

  async getAll(): Promise<UserDocument[]> {
    const datas = await this.userModel.find().exec();

    return datas
  }

  async bulkUpdate(userDto: UserDocument[], data: UserDto, batchSize: number): Promise<UserDocument[]> {
    if (userDto.length === 0) {
      return;
    }

    const successfullyInsertedData = [];

    for (let i = 0; i < userDto.length; i += batchSize) {
      const batch = userDto.slice(i, i + batchSize);
      const bulkUpdateOperations = batch.map(doc => ({
        updateOne: {
          filter: { _id: new Types.ObjectId(doc._id) },
          update: { $set: data }
        }
      }))

      const result = await this.userModel.bulkWrite(bulkUpdateOperations);
      successfullyInsertedData.push(result);
    }

    return successfullyInsertedData;
  }

  async getListPlain(): Promise<UserDocument[]> {
    return this.userModel.find().exec()
  }

  async bulkUpdateUsername(): Promise<UserDocument[]> {
    const users = await this.userModel.find();
    const batchSize = 100;

    if (users.length === 0) {
      return;
    }

    const successfullyInsertedData = [];

    for (let i = 0; i < users.length; i += batchSize) {
      const batch = users.slice(i, i + batchSize);
      const bulkUpdateOperations = batch.map(doc => {
        return ({
          updateOne: {
            filter: { _id: new Types.ObjectId(doc._id) },
            update: {
              $set: {
                username: doc.email.split("@")[0]
              }
            }
          }
        })
      })

      const result = await this.userModel.bulkWrite(bulkUpdateOperations);
      successfullyInsertedData.push(result);
    }

    return successfullyInsertedData;
  }

  async createOTP(otpDto: OtpDto): Promise<UserOTP> {
    const userOTP = new this.userOTPModel(otpDto);
    return userOTP.save();
  }

  async delete(id: string): Promise<User> {
    const user = await this.userModel.findById(id).exec();

    if (!user) {
      throw new NotFoundException(`user tidak ditemukan`);
    }

    return this.userModel.findOneAndDelete({ _id: id });
  }

  async createResetPasswordToken(resetPasswordDto: ResetPasswordDto): Promise<ResetPassword> {
    const resetPassword = new this.resetPasswordModel(resetPasswordDto);
    return resetPassword.save();
  }

  async getUser(userFilterQuery: FilterQuery<User>): Promise<UserDocument> {
    const user = await this.userModel.findOne(userFilterQuery);
    return user;
  }

  async findOTPByEmail(email: string): Promise<UserOTP | null> {
    return this.userOTPModel.findOne({ email }).exec();
  }

  async findResetPasswordToken(filter: FilterQuery<ResetPassword>): Promise<ResetPassword | null> {
    return this.resetPasswordModel.findOne(filter).exec();
  }

  async getList(
    {
      sortBy,
      limit,
      sortOrder,
      skip,
      search,
      fromDate,
      toDate,
      totalMod,
      isInChat,
      filter
    }: {
      sortBy?: string,
      limit?: number,
      sortOrder?: 'asc' | 'desc',
      skip?: number,
      search?: string,
      fromDate?: string,
      toDate?: string,
      totalMod?: string,
      isInChat?: string,
      filter?: { [key: string]: any }
    }
  ): Promise<{ data: UserDocument[]; total: number }> {
    let query = {};

    if (fromDate && toDate) {
      query = {
        ...query,
        createdAt: {
          $gte: new Date(fromDate).toISOString(),
          $lte: new Date(toDate).toISOString()
        }
      }
    } else if (fromDate) {
      query = {
        ...query,
        createdAt: { $gte: new Date(fromDate).toISOString() }
      }
    } else if (toDate) {
      query = {
        ...query,
        createdAt: { $lte: new Date(toDate).toISOString() }
      }
    }

    if (search) {
      const searchFilters = search.split(',');

      const orFilters = searchFilters.map(filter => {
        const [field, value] = filter.split('|');
        const regexValue = value.trim();
        return { [field]: { $regex: regexValue, $options: 'i' } };
      });

      if (query?.["$or"]?.length) {
        query = {
          ...query,
          $or: [
            ...query["$or"],
            ...orFilters
          ]
        }
      } else {
        query = {
          ...query,
          $or: [
            ...orFilters
          ]
        }
      }
    }

    if (totalMod) {
      if (totalMod.startsWith(">")) {
        query = {
          ...query,
          totalMod: { $gt: Number(totalMod.substring(1)) }
        }
      }
      if (totalMod.startsWith(">=")) {
        query = {
          ...query,
          totalMod: { $gte: Number(totalMod.substring(2)) }
        }
      }
      if (totalMod.startsWith("<")) {
        query = {
          ...query,
          totalMod: { $lt: Number(totalMod.substring(1)) }
        }
      }
      if (totalMod.startsWith("<=")) {
        query = {
          ...query,
          totalMod: { $lte: Number(totalMod.substring(2)) }
        }
      }
      if (Boolean(Number(totalMod))) {
        query = {
          ...query,
          totalMod: { $eq: Number(totalMod) }
        }
      }
    }
    if (isInChat === "0") {
      query = {
        ...query,
        $or: [
          { isInChat: "0" },
          { isInChat: { $exists: false } }
        ]
      }
    } else if (isInChat === "1") {
      query = {
        ...query,
        $or: [
          { isInChat: "1" }
        ]
      }
    }

    query = {
      ...filter,
      ...query,
    }

    const pipeline: PipelineStage[] = [
      {
        $match: query
      }
    ];

    let queryCount = {
      ...query
    }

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
    } else if (+limit > 0) {
      pipeline.push(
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
      this.userModel.aggregate(pipeline).exec(),
      this.userModel.count(queryCount).exec()
    ]);

    const total = countResult;

    return { data, total };
  }

  async getCount(
    search?: string,
    fromDate?: string,
    toDate?: string,
    totalMod?: string,
    isInChat?: string,
    filter?: { [key: string]: any }
  ): Promise<{ total: number }> {
    let query = {};

    if (fromDate && toDate) {
      query = {
        ...query,
        createdAt: {
          $gte: new Date(fromDate).toISOString(),
          $lte: new Date(toDate).toISOString()
        }
      }
    } else if (fromDate) {
      query = {
        ...query,
        createdAt: { $gte: new Date(fromDate).toISOString() }
      }
    } else if (toDate) {
      query = {
        ...query,
        createdAt: { $lte: new Date(toDate).toISOString() }
      }
    }

    if (search) {
      const searchFilters = search.split(',');

      const orFilters = searchFilters.map(filter => {
        const [field, value] = filter.split('|');
        const regexValue = value.trim();
        return { [field]: { $regex: regexValue, $options: 'i' } };
      });

      if (query?.["$or"]?.length) {
        query = {
          ...query,
          $or: [
            ...query["$or"],
            ...orFilters
          ]
        }
      } else {
        query = {
          ...query,
          $or: [
            ...orFilters
          ]
        }
      }
    }

    if (totalMod) {
      if (totalMod.startsWith(">")) {
        query = {
          ...query,
          totalMod: { $gt: Number(totalMod.substring(1)) }
        }
      }
      if (totalMod.startsWith(">=")) {
        query = {
          ...query,
          totalMod: { $gte: Number(totalMod.substring(2)) }
        }
      }
      if (totalMod.startsWith("<")) {
        query = {
          ...query,
          totalMod: { $lt: Number(totalMod.substring(1)) }
        }
      }
      if (totalMod.startsWith("<=")) {
        query = {
          ...query,
          totalMod: { $lte: Number(totalMod.substring(2)) }
        }
      }
      if (Boolean(Number(totalMod))) {
        query = {
          ...query,
          totalMod: { $eq: Number(totalMod) }
        }
      }
    }
    if (isInChat === "0") {
      query = {
        ...query,
        $or: [
          { isInChat: "0" },
          { isInChat: { $exists: false } }
        ]
      }
    } else if (isInChat === "1") {
      query = {
        ...query,
        $or: [
          { isInChat: "1" }
        ]
      }
    }

    query = {
      ...filter,
      ...query,
    }

    let queryCount = {
      ...query
    }

    const total = await this.userModel.countDocuments(queryCount).exec();

    return { total };
  }

  async getAnalytics(
    fromDate?: string,
    toDate?: string,
    filter?: { [key: string]: any }
  ): Promise<{ data: any[]; }> {
    let query = {};

    if (fromDate && toDate) {
      query = {
        ...query,
        createdAt: {
          $gte: new Date(fromDate).toISOString(),
          $lte: new Date(toDate).toISOString()
        }
      }
    }

    query = {
      ...filter,
      ...query,
    }

    const pipeline: PipelineStage[] = [
      {
        $match: query
      },
      {
        $group: {
          _id: {
            date: { $substrBytes: ['$createdAt', 0, 7] }
          },
          count: { $sum: 1 }
        }
      },
      {
        $sort: { '_id.createdAt': 1 }
      }
    ];

    const [data] = await Promise.all([
      this.userModel.aggregate(pipeline).exec()
    ]);

    return { data };
  }

  async countAll(): Promise<number> {
    return this.userModel.countDocuments().exec();
  }

  async deleteOtp(email: string): Promise<any> {
    const result = await this.userOTPModel.deleteMany({ email });

    return result
  }

  async deleteResetPassword(email: string): Promise<any> {
    const result = await this.resetPasswordModel.deleteOne({ email, token: { $ne: null } });

    return result
  }

  async findOne(userFilterQuery: FilterQuery<User>): Promise<UserDocument> {
    if (userFilterQuery.phoneNumber) {
      const normalized = normalizePhoneNumber(userFilterQuery.phoneNumber);

      return this.userModel.findOne({
        phoneNumber: { $regex: new RegExp(normalized + "$") }
      });
    }

    const user = await this.userModel.findOne(userFilterQuery);
    return user;
  }

  async findByEmailOrPhone(email: string, phoneNumber: string): Promise<UserDocument> {
    const user = await this.userModel.findOne({ $or: [{ email }, { phoneNumber }] });
    return user;
  }

  async findById(userId: string): Promise<UserDocument> {
    const user = await this.userModel.findById(userId).exec();
    return user
  }

  async findUnfinisedById(userId: string): Promise<boolean> {
    const user = await this.userModel.findOne({
      _id: new Types.ObjectId(userId),
      $or: [
        { province: { $exists: false } },
        { province: '' },
        { provinceId: '' },
        { city: '' }
      ],
    });

    return Boolean(user);
  }

  async create(user: RegisterDto): Promise<UserDocument> {
    const newUser = new this.userModel({
      ...user,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    return newUser.save()
  }

  async update(userId: string, updateUserDto: UpdateUserDto): Promise<UserDocument> {
    const updatedDocument = await this.userModel
      .findByIdAndUpdate(userId, { ...updateUserDto, updatedAt: new Date().toISOString() }, { new: true })
      .exec();

    return updatedDocument;
  }

  async updateOnlineStatus(userId: string, online: boolean): Promise<UserDocument> {
    const updatedDocument = await this.userModel
      .findByIdAndUpdate(userId, { online, lastOnline: new Date().toISOString() }, { new: true })
      .exec();

    return updatedDocument;
  }

  async updateNotificationSettings(userId: string, notificationSettingsDto: NotificationSettingsDto): Promise<UserDocument> {
    const user = await this.userModel.findById(userId).exec();

    if (!user) {
      throw new NotFoundException(`user tidak ditemukan`);
    }

    const existingSettings = user?.notificationSettings;

    const existingSettingIndex = existingSettings.findIndex(
      (setting) => setting.type === notificationSettingsDto.type
    );

    if (existingSettingIndex >= 0) {
      existingSettings[existingSettingIndex] = {
        ...existingSettings[existingSettingIndex],
        isActive: notificationSettingsDto.isActive,
        activities: notificationSettingsDto.activities,
      };
    } else {
      existingSettings.push(notificationSettingsDto);
    }

    user.notificationSettings = existingSettings;
    user.updatedAt = new Date().toISOString();

    const updatedDocument = await user.save();

    return updatedDocument;
  }

  async updateRefreshToken(userId: string, refreshToken: string): Promise<User> {
    return await this.userModel.findByIdAndUpdate({ _id: userId }, { refreshToken }, { new: true }).exec();
  }

  async updatePassword(userId: string, password: string): Promise<User> {
    const updatedDocument = await this.userModel
      .findByIdAndUpdate(userId, { password, updatedAt: new Date().toISOString() }, { new: true })
      .exec();

    return updatedDocument;
  }
}
