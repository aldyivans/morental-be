import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AdminOTPDocument = AdminOTP & Document;

@Schema()
export class AdminOTP {
  @Prop({ required: true })
  method: string;

  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  otp: string;

  @Prop({ default: Date.now, expires: '5m' })
  createdAt: Date;
}

export const AdminOTPSchema = SchemaFactory.createForClass(AdminOTP);
