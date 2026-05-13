import { Injectable } from '@nestjs/common';
import { User, UserDocument } from '../../data/user/user/schemas/user.schema';
import { UserRepository } from '../../repositories/user/user.repository';
import { UpdateUserDto } from '../../data/user/user/dto/update-user.dto';
import { UserDto } from '../../data/user/user/dto/user.dto';
import { UserOTP } from '../../data/user/user/schemas/userOtp.schema';
import { ResetPasswordDto } from '../../data/user/user/dto/resetPassword.dto';
import { ResetPassword } from '../../data/user/user/schemas/resetPassword.schema';
import { OtpDto } from '../../data/user/user/dto/otp.dto';
import { NotificationSettingsDto } from '../../data/user/user/dto/notification-settings.dto';
import { FilterQuery } from 'mongoose';
import { RegisterDto } from 'src/data/user/user/dto/register.dto';

@Injectable()
export class UserService {
  constructor(
    private readonly userRepository: UserRepository
  ) { }

  async createOTP(otpDto: OtpDto): Promise<UserOTP> {
    return this.userRepository.createOTP(otpDto);
  }

  async delete(id: string): Promise<User> {
    return this.userRepository.delete(id)
  }

  async getAll(): Promise<UserDocument[]> {
    return this.userRepository.getAll()
  }

  async bulkUpdate(modDto: UserDocument[], data: UserDto): Promise<UserDocument[]> {
    return this.userRepository.bulkUpdate(modDto, data, 100);
  }

  async bulkUpdateUsername(): Promise<UserDocument[]> {
    return this.userRepository.bulkUpdateUsername();
  }

  async getListPlain(): Promise<UserDocument[]> {
    return this.userRepository.getListPlain()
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
    return this.userRepository.getList({ sortBy, limit, sortOrder, skip, search, fromDate, toDate, totalMod, isInChat, filter })
  }

  async getCount(
    {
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
  ): Promise<{ total: number }> {
    return this.userRepository.getCount(search, fromDate, toDate, totalMod, isInChat, filter)
  }

  async getAnalytics(
    fromDate: string,
    toDate: string,
    filter?: { [key: string]: any }
  ): Promise<{ data: any[] }> {
    return this.userRepository.getAnalytics(fromDate, toDate, filter)
  }

  async findOne(filter?: { [key: string]: any }): Promise<UserDocument | null> {
    return this.userRepository.findOne(filter);
  }

  async countAll(): Promise<number> {
    return this.userRepository.countAll();
  }

  async createResetPasswordToken(resetPasswordDto: ResetPasswordDto): Promise<ResetPassword> {
    return this.userRepository.createResetPasswordToken(resetPasswordDto);
  }

  async findByEmail(email: string): Promise<UserDocument | null> {
    return this.userRepository.findOne({ email });
  }

  async findByEmailOrPhone(email: string, phoneNumber: string): Promise<UserDocument | null> {
    return this.userRepository.findByEmailOrPhone(email, phoneNumber);
  }

  async findById(userId: string): Promise<UserDocument> {
    return this.userRepository.findById(userId)
  }

  async findUnfinisedById(ownerId: string): Promise<boolean> {
    return this.userRepository.findUnfinisedById(ownerId)
  }

  async findOTPByEmail(email: string): Promise<UserOTP | null> {
    return this.userRepository.findOTPByEmail(email);
  }

  async findByPhoneNumber(phoneNumber: string): Promise<UserDocument | null> {
    return this.userRepository.findOne({ phoneNumber });
  }

  async findResetPasswordToken(filter: FilterQuery<ResetPassword>): Promise<ResetPassword | null> {
    return this.userRepository.findResetPasswordToken(filter);
  }

  async deleteOtp(email: string): Promise<any> {
    return this.userRepository.deleteOtp(email);
  }

  async deleteResetPassword(email: string): Promise<any> {
    return this.userRepository.deleteResetPassword(email);
  }

  async create(userDto: RegisterDto): Promise<UserDocument> {
    return this.userRepository.create({
      ...userDto
    })
  }

  async update(userId: string, updateUserDto: UpdateUserDto): Promise<UserDocument> {
    return this.userRepository.update(userId, updateUserDto);
  }

  async updateNotificationSettings(userId: string, notificationSettingsDto: NotificationSettingsDto): Promise<UserDocument> {
    return this.userRepository.updateNotificationSettings(userId, notificationSettingsDto);
  }

  async updateRefreshToken(userId: string, refreshToken: string): Promise<User> {
    return this.userRepository.updateRefreshToken(userId, refreshToken);
  }

  async updatePassword(userId: string, newPassword: string): Promise<User> {
    return this.userRepository.updatePassword(userId, newPassword);
  }

  async updateOnlineStatus(userId: string, online: boolean): Promise<UserDocument> {
    return this.userRepository.updateOnlineStatus(userId, online);
  }
}
