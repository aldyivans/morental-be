import { Type } from "class-transformer";
import { IsArray, IsBoolean, IsNotEmpty, IsOptional, IsString, ValidateNested } from "class-validator";

export class FilterAnnouncementDto {
  @IsOptional()
  @IsString()
  sortBy?: string;

  @IsOptional()
  @IsString()
  sortOrder?: "asc" | "desc";

  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsString()
  country?: string;

  @IsOptional()
  @IsString()
  totalMod?: string;

  @IsOptional()
  @IsString()
  isInChat?: string;
}

export class AnnouncementDto {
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
  @IsBoolean()
  isUserLogs?: boolean;

  @IsOptional()
  @IsString()
  userLogAnnouncementId?: string;

  @IsOptional()
  @IsBoolean()
  isPopUpShow?: boolean;

  @IsOptional()
  @IsBoolean()
  isTutorial?: boolean;

  @IsOptional()
  @IsBoolean()
  isDirectToZooLyfe?: boolean;

  @IsOptional()
  @ValidateNested()
  @Type(() => FilterAnnouncementDto)
  filter?: FilterAnnouncementDto;

  @IsOptional()
  pic?: any;

  @IsOptional()
  @IsBoolean()
  blastNotification?: boolean;
}
