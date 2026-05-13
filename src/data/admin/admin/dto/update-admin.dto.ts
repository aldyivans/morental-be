import { Transform } from 'class-transformer';
import { IsBoolean, IsObject, IsOptional, IsString } from 'class-validator';

export class UpdateAdminDto {
  @IsString()
  @IsOptional()
  fullname?: string;

  @IsOptional()
  image?: any;

  @IsString()
  @IsOptional()
  phoneNumber?: string;


  @IsString()
  @IsOptional()
  email?: string;

  @IsString()
  @IsOptional()
  role?: string;

  @IsString()
  @IsOptional()
  country?: string;

  @IsString()
  @IsOptional()
  imageUrl?: string;

  @IsString()
  @IsOptional()
  password?: string;

  @IsString()
  @IsOptional()
  refreshToken?: string;


  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  isVerified?: boolean;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true' || value === true) return true;
    if (value === 'false' || value === false) return false;
    return value;
  })
  @IsBoolean()
  receiveNotification?: boolean;

  @IsObject()
  @IsOptional()
  @Transform(({ value }) => {
    console.log(value);
    if (value.email === 'true' || value.email === true) return { email: true };
    if (value.email === 'false' || value.email === false) return { email: false };
    return value;
  })
  mfaEnabled?: {
    email?: boolean;
  };
}
