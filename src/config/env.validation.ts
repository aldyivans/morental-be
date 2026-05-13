import { plainToInstance } from 'class-transformer';
import { IsEnum, IsNumber, IsOptional, IsString, validateSync } from 'class-validator';

enum Environment {
  Development = "development",
  Production = "production",
  Test = "test",
  Provision = "provision",
}

class EnvironmentVariables {
  @IsEnum(Environment)
  @IsOptional()
  NODE_ENV: Environment;

  @IsNumber()
  @IsOptional()
  PORT: number;

  @IsString()
  MONGODB_URI: string;

  @IsString()
  SESSION_SECRET: string;

  @IsNumber()
  SESSION_AGE: number;

  @IsString()
  JWT_ACCESS_USER_SECRET: string;

  @IsString()
  JWT_REFRESH_USER_SECRET: string;

  @IsString()
  JWT_ACCESS_ADMIN_SECRET: string;

  @IsString()
  JWT_REFRESH_ADMIN_SECRET: string;

  // AWS S3
  @IsString()
  AWS_REGION: string;
  @IsString()
  AWS_ACCESS_KEY_ID: string;
  @IsString()
  AWS_SECRET_ACCESS_KEY: string;
  @IsString()
  AWS_ENDPOINT: string;
  @IsString()
  S3_BUCKET: string;

  // SMTP Email
  @IsString()
  SMTP_HOST: string;
  @IsNumber()
  SMTP_PORT: number;
  @IsString()
  EMAIL: string;
  @IsString()
  PASSWORD: string;
  @IsString()
  FROM: string;
  @IsString()
  EMAIL2: string;

  // Frontend URLs
  @IsString()
  REACT_APP_HOST: string;

  // Midtrans
  @IsString()
  @IsOptional()
  MIDTRANS_SERVER_KEY?: string;

  // JNE
  @IsString()
  @IsOptional()
  JNE_USERNAME?: string;
  @IsString()
  @IsOptional()
  JNE_API_KEY?: string;

  // Web Push
  @IsString()
  @IsOptional()
  WEB_PUSH_PUBLIC_KEY?: string;
  @IsString()
  @IsOptional()
  WEB_PUSH_PRIVATE_KEY?: string;
}

export function validate(config: Record<string, unknown>) {
  const validatedConfig = plainToInstance(
    EnvironmentVariables,
    config,
    { enableImplicitConversion: true },
  );
  const errors = validateSync(validatedConfig, { skipMissingProperties: false });

  if (errors.length > 0) {
    throw new Error(errors.toString());
  }
  return validatedConfig;
}
