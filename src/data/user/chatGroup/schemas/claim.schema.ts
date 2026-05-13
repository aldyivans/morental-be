import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type ChatGroupDocument = ChatGroup & Document;

@Schema()
export class ChatGroup {
  @Prop()
  createdAt: string;

  @Prop()
  updatedAt: string;

  @Prop({ type: String, ref: 'Chat' })
  latestChatId?: string;

  @Prop({ type: String, ref: 'User' })
  userId?: string;

  @Prop({ type: String, ref: 'Claim' })
  claimId?: string;

  @Prop({ type: String, enum: ["1", "0"], default: "0" })
  isRead: "1" | "0"

  @Prop()
  type: "TICKET" | "USER"
}


export const ChatGroupSchema = SchemaFactory.createForClass(ChatGroup);
