import { IsBoolean, IsOptional, IsString } from "class-validator";

export class InternalConfigDto {
  @IsBoolean()
  @IsOptional()
  mailMonitor: boolean;

  @IsBoolean()
  @IsOptional()
  event: boolean;

  @IsBoolean()
  @IsOptional()
  mailAnnouncement: boolean;

  @IsBoolean()
  @IsOptional()
  discussionWithTemplate: boolean;

  @IsString()
  @IsOptional()
  discussionTemplate: string;

  @IsString()
  @IsOptional()
  helpChatTemplate: string;

  @IsString()
  @IsOptional()
  hexInfoTemplate: string;
}
