import { Transform } from 'class-transformer';
import { IsBoolean, IsEmail, IsIn, IsNumber, IsObject, IsOptional, IsString } from 'class-validator';

export class HistoryDto {
  @IsString()
  @IsOptional()
  updatedAt: string;
  @IsString()
  @IsOptional()
  fullname?: string;
  @IsString()
  @IsOptional()
  username?: string;
  @IsString()
  @IsOptional()
  instagram_username?: string;
  @IsString()
  @IsOptional()
  phoneNumber?: string;
  @IsString()
  @IsOptional()
  birthDate?: string;
  @IsString()
  @IsOptional()
  city?: string;
  @IsString()
  @IsOptional()
  province?: string;
  @IsString()
  @IsOptional()
  country?: string;
  @IsString()
  @IsOptional()
  address?: string;
  @IsString()
  @IsOptional()
  imageUrl?: string;
  @IsEmail()
  @IsOptional()
  email?: string;
  @IsOptional()
  pic?: any;
  @IsString()
  @IsOptional()
  note?: string;

  @IsString()
  @IsOptional()
  title?: string;
  @IsString()
  @IsOptional()
  relatedId?: string;
  @IsIn(["MOD", "CLAIM"])
  @IsOptional()
  type?: "MOD" | "CLAIM";
  @IsString()
  @IsOptional()
  activityCode?: string;
}
export class UpdateUserDto {
  @IsString()
  @IsOptional()
  fullname?: string;
  @IsString()
  @IsOptional()
  username?: string;
  @IsString()
  @IsOptional()
  instagram_username?: string;
  @IsString()
  @IsOptional()
  phoneNumber?: string;
  @IsString()
  @IsOptional()
  birthDate?: string;
  @IsString()
  @IsOptional()
  city?: string;
  @IsString()
  @IsOptional()
  province?: string;
  @IsString()
  @IsOptional()
  country?: string;
  @IsEmail()
  @IsOptional()
  email?: string;
  @IsString()
  @IsOptional()
  address?: string;
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => Boolean(value))
  isBlocked?: boolean;
  @IsBoolean()
  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  isSuspected?: boolean;
  @IsString()
  @IsOptional()
  imageUrl?: string;
  @IsString()
  @IsOptional()
  refreshToken?: string;
  @IsOptional()
  histories?: HistoryDto[];
  @IsNumber()
  @IsOptional()
  totalClaim?: number;
  @IsNumber()
  @IsOptional()
  @Transform(({ value }) => Number(value))
  totalMod?: number;
  @IsString()
  @IsOptional()
  zipCode?: string;
  @IsString()
  @IsOptional()
  subdistrict?: string;
  @IsIn(["1", "0"])
  @IsOptional()
  isInChat?: "1" | "0";
  @IsString()
  @IsOptional()
  password?: string;
  @IsIn(["id", "en"])
  @IsOptional()
  language?: "id" | "en";
  @IsString()
  @IsOptional()
  adminId?: string;
  @IsString()
  @IsOptional()
  lastLogin?: string;
  @IsString()
  @IsOptional()
  lastOnline?: string;
  @IsString()
  @IsOptional()
  provinceId?: string;
  @IsString()
  @IsOptional()
  note?: string;
  @IsBoolean()
  @IsOptional()
  online?: boolean;
  @IsString()
  @IsOptional()
  announcementId?: string;
  @IsIn(["MALE", "FEMALE"])
  @IsOptional()
  gender?: "MALE" | "FEMALE";
  @IsObject()
  @IsOptional()
  mfaEnabled?: {
    email?: boolean;
  };
}
