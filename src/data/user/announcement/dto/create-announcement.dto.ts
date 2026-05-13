import { Transform, Type } from "class-transformer";
import { IsArray, IsBoolean, IsNotEmpty, IsOptional, IsString, ValidateNested } from "class-validator";
import { FilterAnnouncementDto } from "./announcement.dto";

export class CreateAnnouncementDto {
  @IsOptional()
  files?: any;

  @IsOptional()
  image?: any;

  @IsNotEmpty()
  @IsString()
  title: string;

  @IsOptional()
  @IsString()
  imageUrl?: string;

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  @IsNotEmpty()
  @IsString()
  content: string;

  @IsNotEmpty()
  @IsString()
  category: string;

  @IsNotEmpty()
  @Transform(({ value }) => Boolean(value))
  @IsBoolean()
  joinableEvent: boolean;

  @IsNotEmpty()
  @IsString()
  status: 'ACTIVE' | 'INACTIVE';

  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  views: string[];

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
