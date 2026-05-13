import { IsString, IsNotEmpty, IsOptional, ValidateNested, IsIn } from 'class-validator';
import { Type } from 'class-transformer';
import { Attachments, ReplyDataDto } from './helpChat.dto';

export class CreateHelpChatDto {
  @IsString()
  @IsOptional()
  createdAt: string;

  @IsOptional()
  files?: any;

  @IsString()
  @IsIn(['User', 'Admin'])
  @IsNotEmpty()
  type: "User" | "Admin";

  @IsString()
  @IsOptional()
  message: string;

  @IsString()
  @IsOptional()
  user?: string;

  @IsString()
  @IsOptional()
  key?: string;

  @IsString()
  @IsOptional()
  isReply?: string;

  @IsOptional()
  @ValidateNested()
  @Type(() => ReplyDataDto)
  replyData?: ReplyDataDto;

  @IsOptional()
  @ValidateNested()
  @Type(() => Attachments)
  attachments?: Attachments;
}
