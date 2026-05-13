import { IsOptional, IsString } from 'class-validator';

export class UpdateHelpChatGroupDto {
  @IsString()
  @IsOptional()
  type?: string;

  @IsString()
  @IsOptional()
  isRead?: string;

  @IsString()
  @IsOptional()
  isPinned?: string;

  @IsString()
  @IsOptional()
  isActive?: string;

  @IsString()
  @IsOptional()
  isAttachment?: string;

  @IsString()
  @IsOptional()
  message?: string;
}
