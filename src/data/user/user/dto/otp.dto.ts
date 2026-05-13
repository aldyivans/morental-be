import { IsEmail, IsNotEmpty, IsOptional, IsString, Length } from "class-validator";

export class OtpDto {
  @IsString()
  @IsNotEmpty()
  method: string;

  @IsEmail()
  email: string;

  @IsOptional()
  @IsString()
  phoneNumber?: string;

  @IsString()
  @Length(6, 6)
  otp: string;
}
