import { IsEmail, IsNotEmpty, IsOptional, IsString, Length } from "class-validator";

export class RequestOtpDto {
  @IsString()
  @IsNotEmpty()
  method: string;

  @IsEmail()
  email: string;

  @IsString()
  @IsOptional()
  phoneNumber: string;

  @IsString()
  country: string;

  @IsString()
  @IsOptional()
  fullname: string
}
