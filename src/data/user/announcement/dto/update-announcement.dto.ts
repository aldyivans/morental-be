import { Transform, Type } from "class-transformer";
import { IsArray, IsBoolean, IsOptional, IsString, ValidateNested } from "class-validator";
import { FilterAnnouncementDto } from "./announcement.dto";

export class UpdateAnnouncementDto {
  @IsOptional()
  files?: any;

  @IsOptional()
  image?: any;

  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsOptional()
  @IsString()
  content?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @Transform(({ value }) => Boolean(value))
  @IsBoolean()
  joinableEvent?: boolean;

  @IsOptional()
  @IsString()
  status?: 'ACTIVE' | 'INACTIVE';

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  views?: string[];

  @IsOptional()
  @Transform(({ value }) => Boolean(value))
  @IsBoolean()
  isUserLogs?: boolean;

  @IsOptional()
  @IsString()
  userLogAnnouncementId?: string;

  @IsOptional()
  @Transform(({ value }) => Boolean(value))
  @IsBoolean()
  isPopUpShow?: boolean;

  @IsOptional()
  @Transform(({ value }) => Boolean(value))
  @IsBoolean()
  isTutorial?: boolean;

  @IsOptional()
  @Transform(({ value }) => Boolean(value))
  @IsBoolean()
  isDirectToZooLyfe?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => FilterAnnouncementDto)
  filter: FilterAnnouncementDto;

  @IsOptional()
  pic?: any;

  @IsOptional()
  @IsBoolean()
  blastNotification?: boolean;
}
