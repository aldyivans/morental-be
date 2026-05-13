import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Exclude } from 'class-transformer';
import { Document } from 'mongoose';

export type AdminDocument = Admin & Document;

@Schema()
export class Admin {
  @Prop()
  createdAt: string;

  @Prop()
  updatedAt: string;

  @Prop({ unique: true, required: true })
  email: string;

  @Prop({ required: true })
  fullname: string;

  @Prop({ required: true })
  role: string;

  @Prop({ required: true })
  phoneNumber: string;

  @Prop({ required: true })
  country: string;

  @Prop()
  imageUrl: string;

  @Prop({ default: false })
  receiveNotification?: boolean;

  @Prop({ default: false })
  isVerified?: boolean;

  @Prop({ required: true })
  @Exclude()
  password: string;

  @Prop()
  @Exclude()
  refreshToken: string;

  @Prop({ type: Object, default: { email: false } })
  mfaEnabled?: {
    email?: boolean;
  };
}

export const AdminSchema = SchemaFactory.createForClass(Admin);
