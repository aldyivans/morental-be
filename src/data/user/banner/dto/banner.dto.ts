import { IsArray, IsNotEmpty, IsOptional, IsString } from "class-validator";

export class BannerDto {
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
  description: string;

  @IsNotEmpty()
  @IsString()
  link: string;
}
