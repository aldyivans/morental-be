import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { AdminDto, UserDto } from '../dto/helpChat.dto';

export type HelpChatDocument = HelpChat & Document;

interface Attachments {
  video: string;
  images: string[];
}

@Schema()
export class HelpChat {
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

  @Prop({ type: String, enum: ["1", "0"], default: "0" })
  isReply?: "1" | "0";

  @Prop({ type: Object })
  replyData?: {
    _id: string;
    type: "User" | "Admin";
    user?: UserDto;
    admin?: AdminDto;
    message: string;
    attachments?: Attachments;
  };

  @Prop({ required: true, type: String, enum: ["1", "0"], default: "0" })
  isActive: "1" | "0";

  @Prop({ type: String, ref: 'User' })
  user: string;

  @Prop({ type: String, ref: 'HelpChatGroup' })
  chatGroupId: string;

  @Prop({ default: false })
  isTemplate?: boolean;

  @Prop()
  owner: UserDto;

  @Prop()
  admin: AdminDto;

  @Prop({ type: Object })
  attachments?: Attachments;
}

export const HelpChatSchema = SchemaFactory.createForClass(HelpChat);
