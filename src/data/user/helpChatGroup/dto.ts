import { IsString, IsNotEmpty, IsOptional, IsIn, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';

export class UserDto {
  @IsString()
  @IsNotEmpty()
  _id: string;

  @IsString()
  @IsNotEmpty()
  fullname: string;

  @IsString()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;
}

export class AdminDto {
  @IsString()
  @IsNotEmpty()
  _id: string;

  @IsString()
  @IsNotEmpty()
  fullname: string;

  @IsString()
  @IsNotEmpty()
  role: string;

  @IsString()
  @IsNotEmpty()
  email: string;

  @IsString()
  @IsNotEmpty()
  phoneNumber: string;

  @IsString()
  @IsNotEmpty()
  country: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;
}

export class HelpChatGroupDto {
  @IsString()
  @IsIn(['User', 'Admin'])
  @IsNotEmpty()
  type: "User" | "Admin";

  @IsString()
  @IsNotEmpty()
  message: string;

  @ValidateNested()
  @Type(() => UserDto)
  user?: UserDto;

  @IsString()
  userId: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => AdminDto)
  admin?: AdminDto;

  @IsString()
  @IsOptional()
  isRead?: string;

  @IsString()
  @IsOptional()
  isPinned?: string;

  @IsString()
  @IsString()
  @IsOptional()
  isActive?: string;

  @IsString()
  @IsOptional()
  isAttachment?: string;
}
