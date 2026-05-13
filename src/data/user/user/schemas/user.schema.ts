import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Exclude } from 'class-transformer';
import { Document } from 'mongoose';

export type UserDocument = User & Document;

interface History {
  updatedAt: string;
  fullname?: string;
  username?: string;
  instagram_username?: string;
  phoneNumber?: string;
  birthDate?: string;
  city?: string;
  province?: string;
  country?: string;
  address?: string;
  imageUrl?: string;
  zipCode?: string;
  note?: string;
  pic?: any;

  title?: string;
  relatedId?: string;
  type?: "MOD" | "CLAIM";
  activityCode?: string;
}

interface NotificationSettings {
  type: 'PUSH_NOTIFICATION' | 'EMAIL';
  isActive: boolean;
  activities: Array<'CLAIM' | 'MOD' | 'STORE' | 'LOST_REPORT' | 'ANNOUNCEMENT' | 'BANNER'>;
}
@Schema()
export class User {
  @Prop()
  createdAt: string;

  @Prop()
  updatedAt: string;

  @Prop({ unique: true, required: true })
  email: string;

  @Prop({ unique: true, required: true })
  username: string;

  @Prop({ required: true })
  fullname: string;

  @Prop()
  instagram_username: string;

  @Prop({ required: true, unique: true })
  phoneNumber: string;

  @Prop({ required: true })
  birthDate: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  province: string;

  @Prop({ required: true })
  subdistrict: string;

  @Prop()
  provinceId: string;

  @Prop({ required: true })
  country: string;

  @Prop({ required: true })
  address: string;

  @Prop({ required: true })
  zipCode: string;

  @Prop({ required: true, default: 0 })
  totalClaim: number;

  @Prop({ required: true, default: 0 })
  totalMod: number;

  @Prop({ type: Number, default: 0 })
  productCount: number;

  @Prop()
  imageUrl: string;

  @Prop({ default: false })
  isBlocked: boolean;

  @Prop({ default: false })
  isSuspected: boolean;

  @Prop({ required: true })
  @Exclude()
  password: string;

  @Prop()
  @Exclude()
  refreshToken: string;

  @Prop({ _id: false })
  histories: History[];

  @Prop({ type: [Object] })
  notificationSettings: NotificationSettings[]

  @Prop({ required: true, type: String, enum: ["1", "0"], default: "0" })
  isInChat: "1" | "0";

  @Prop({ required: true, default: "id" })
  language: "id" | "en";

  @Prop({ type: String, ref: 'Admin' })
  adminId?: string;

  @Prop()
  lastLogin: string;

  @Prop()
  lastOnline: string;

  @Prop()
  online: boolean;

  @Prop()
  announcementId: string;

  @Prop({ required: true })
  gender: "MALE" | "FEMALE";

  @Prop({ type: Object, default: { email: false } })
  mfaEnabled: {
    email?: boolean;
  }
}

export const UserSchema = SchemaFactory.createForClass(User);
