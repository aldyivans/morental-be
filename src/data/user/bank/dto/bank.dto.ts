import { IsNotEmpty, IsString } from "class-validator";

export class BankDto {
  @IsNotEmpty()
  @IsString()
  name: string;

  @IsNotEmpty()
  @IsString()
  bankName: string;

  @IsNotEmpty()
  @IsString()
  bankAccount: string;
}
