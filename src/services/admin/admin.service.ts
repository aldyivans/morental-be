import { Injectable } from '@nestjs/common';
import { AdminRepository } from '../../repositories/admin/admin.repository';
import { UpdateAdminDto } from '../../data/admin/admin/dto/update-admin.dto';
import { AdminDto } from '../../data/admin/admin/dto/admin.dto';
import { OtpDto } from '../../data/admin/admin/dto/otp.dto';
import { AdminDocument, Admin } from '../../data/admin/admin/schemas/admin.schema';
import { AdminOTP } from '../../data/admin/admin/schemas/adminOtp.schema';

@Injectable()
export class AdminService {
  constructor(
    private readonly adminRepository: AdminRepository
  ) { }

  async createOTP(otpDto: OtpDto): Promise<AdminOTP> {
    return this.adminRepository.createOTP(otpDto);
  }

  async findByEmail(email: string): Promise<AdminDocument | null> {
    return this.adminRepository.findOne({ email });
  }

  async findByRole(role: string): Promise<AdminDocument[] | null> {
    return this.adminRepository.findByRole(role);
  }

  async findById(adminId: string): Promise<AdminDocument> {
    return this.adminRepository.findById(adminId)
  }

  async getList(sortBy: string, limit: number, sortOrder: 'asc' | 'desc', skip: number, filter?: { [key: string]: any }): Promise<{ data: AdminDocument[]; total: number }> {
    return this.adminRepository.getList(sortBy, limit, sortOrder, skip, filter)
  }

  async countAll(): Promise<number> {
    return this.adminRepository.countAll();
  }

  async findOTPByEmail(email: string): Promise<AdminOTP | null> {
    return this.adminRepository.findOTPByEmail(email);
  }

  async deleteOtp(email: string): Promise<any> {
    return this.adminRepository.deleteOtp(email);
  }

  async create(adminDto: AdminDto): Promise<Admin> {
    return this.adminRepository.create({
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...adminDto
    })
  }

  async update(adminId: string, updateAdminDto: UpdateAdminDto): Promise<Admin> {
    return this.adminRepository.update(adminId, updateAdminDto);
  }

  async delete(id: string): Promise<Admin> {
    return this.adminRepository.delete(id)
  }

  async updatePassword(adminId: string, newPassword: string): Promise<Admin> {
    return this.adminRepository.updatePassword(adminId, newPassword);
  }
}
