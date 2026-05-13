import { IsIn, IsOptional, IsString } from "class-validator";

export class UpdateAddressDto {
  @IsOptional()
  @IsString()
  recipientName: string;

  @IsOptional()
  @IsString()
  phoneNumber: string;

  @IsOptional()
  @IsString()
  fullAddress: string;

  @IsOptional()
  @IsString()
  province: string;

  @IsOptional()
  @IsString()
  provinceId?: string;

  @IsOptional()
  @IsString()
  city: string;

  @IsOptional()
  @IsString()
  subdistrict: string;

  @IsOptional()
  @IsString()
  zipCode: string;

  @IsOptional()
  @IsString()
  note: string;

  @IsOptional()
  @IsString()
  addressLabel: string;

  @IsOptional()
  @IsIn(["1", "0"])
  isPrimary: "1" | "0";

  @IsOptional()
  @IsString()
  owner: string;
}
