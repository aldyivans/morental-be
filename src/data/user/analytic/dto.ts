import { IsString } from "class-validator";

export class AnalyticDto {
  @IsString()
  type: string;

  @IsString()
  action: string;

  @IsString()
  refId: string;

  @IsString()
  country: string;
}
