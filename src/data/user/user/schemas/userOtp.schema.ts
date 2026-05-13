import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type UserOTPDocument = UserOTP & Document;

@Schema()
export class UserOTP {
  @Prop({ required: true })
  method: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  otp: string;

  @Prop({ default: Date.now, expires: '10m' })
  createdAt: Date;
}

export const UserOTPSchema = SchemaFactory.createForClass(UserOTP);
