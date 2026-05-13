import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { AdminDto, UserDto } from './dto';

export type HelpChatGroupDocument = HelpChatGroup & Document;

@Schema()
export class HelpChatGroup {
  @Prop()
  createdAt: string;

  @Prop()
  message: string;

  @Prop({ required: true, type: String, enum: ["User", "Admin"] })
  type: "User" | "Admin";

  @Prop({ required: true, type: String, enum: ["1", "0"], default: "0" })
  isRead: "1" | "0";

  @Prop({ required: true, type: String, enum: ["1", "0"], default: "0" })
  isPinned: "1" | "0";

  @Prop({ required: true, type: String, enum: ["1", "0"], default: "0" })
  isActive: "1" | "0";

  @Prop({ required: true, type: String, enum: ["1", "0"], default: "0" })
  isAttachment: "1" | "0";

  @Prop()
  user: UserDto;

  @Prop()
  userId: string;

  @Prop()
  admin: AdminDto;
}

export const HelpChatGroupSchema = SchemaFactory.createForClass(HelpChatGroup);
