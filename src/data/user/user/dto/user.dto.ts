import { Transform } from "class-transformer";
import { IsBoolean, IsEmail, IsIn, IsNotEmpty, IsNumber, IsOptional, IsString } from "class-validator";

export class UserDto {
  @IsNotEmpty()
  @IsString()
  fullname: string;

  @IsNotEmpty()
  @IsString()
  username: string;

  @IsOptional()
  @IsString()
  instagram_username?: string;

  @IsNotEmpty()
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @IsString()
  phoneNumber: string;

  @IsNotEmpty()
  @IsString()
  birthDate: string;

  @IsNotEmpty()
  @IsString()
  city: string;

  @IsNotEmpty()
  @IsString()
  province: string;

  @IsOptional()
  @IsString()
  provinceId?: string;

  @IsNotEmpty()
  @IsString()
  country: string;

  @IsNotEmpty()
  @IsString()
  address: string;

  @IsOptional()
  @IsBoolean()
  @Transform(({ value }) => Boolean(value))
  isBlocked?: boolean;

  @IsOptional()
  @IsString()
  imageUrl: string;

  @IsNotEmpty()
  @IsString()
  password: string;

  @IsOptional()
  @IsString()
  refreshToken: string;

  @IsNumber()
  @IsOptional()
  @Transform(({ value }) => Number(value))
  totalClaim?: number;

  @IsNumber()
  @IsOptional()
  @Transform(({ value }) => Number(value))
  totalMod?: number;

  @IsNotEmpty()
  @IsString()
  zipCode: string;

  @IsNotEmpty()
  @IsString()
  isInChat?: "1" | "0";

  @IsNotEmpty()
  @IsIn(["id", "en"])
  language: "id" | "en";

  @IsNotEmpty()
  @IsIn(["MALE", "FEMALE"])
  gender: "MALE" | "FEMALE";

  @IsNotEmpty()
  @IsString()
  subdistrict: string;
}
