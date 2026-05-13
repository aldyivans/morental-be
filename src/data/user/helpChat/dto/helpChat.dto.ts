import { IsString, IsNotEmpty, IsOptional, IsIn, ValidateNested, IsBoolean, IsArray, IsObject } from 'class-validator';
import { Type } from 'class-transformer';

export class Attachments {
  @IsArray()
  @IsString({ each: true })
  @IsOptional()
  images: string[];

  @IsString()
  @IsOptional()
  video: string;
}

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
  @IsOptional()
  _id?: string;

  @IsString()
  @IsOptional()
  fullname: string;

  @IsString()
  @IsOptional()
  role?: string;

  @IsString()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  phoneNumber?: string;

  @IsString()
  @IsOptional()
  country?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;
}

export class ReplyDataDto {
  @IsString()
  @IsNotEmpty()
  _id: string;

  @IsString()
  @IsIn(['User', 'Admin'])
  @IsNotEmpty()
  type: "User" | "Admin";

  @IsOptional()
  @ValidateNested()
  @Type(() => UserDto)
  user?: UserDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => AdminDto)
  admin?: AdminDto;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => Attachments)
  attachments?: Attachments;
}

export class HelpChatDto {
  @IsString()
  @IsOptional()
  createdAt: string;

  @IsString()
  @IsNotEmpty()
  type: string;

  @IsString()
  @IsOptional()
  message: string;

  @IsString()
  @IsOptional()
  user?: string;

  @IsString()
  @IsNotEmpty()
  chatGroupId: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => UserDto)
  owner?: UserDto;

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
  @IsOptional()
  isReply?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => ReplyDataDto)
  replyData?: ReplyDataDto;

  @IsString()
  @IsOptional()
  isActive?: string;

  @IsBoolean()
  @IsOptional()
  isTemplate?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => Attachments)
  attachments?: Attachments;
}
