import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ResetPasswordDocument = ResetPassword & Document;

@Schema()
export class ResetPassword {
  @Prop({ required: true })
  email: string;

  @Prop({ required: true })
  token: string;

  @Prop({ default: Date.now, expires: '5m' })
  createdAt: Date;
}

export const ResetPasswordSchema = SchemaFactory.createForClass(ResetPassword);
