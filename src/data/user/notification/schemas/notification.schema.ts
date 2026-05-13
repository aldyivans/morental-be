import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, SchemaTypes } from 'mongoose';

export type NotificationDocument = Notification & Document;

@Schema()
export class Notification {
  @Prop()
  createdAt: string;

  @Prop()
  updatedAt: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  message: string;

  @Prop({ required: true })
  isRead: string;

  @Prop()
  attachment: string;

  @Prop({ required: true, type: SchemaTypes.Mixed })
  recipient: any;

  @Prop({ required: true })
  claimId: string;

  @Prop()
  url?: string;

  @Prop()
  rejectReason?: string;

  @Prop()
  hexId?: string;

  @Prop()
  ticketCode?: string;
}

export const NotificationSchema = SchemaFactory.createForClass(Notification);
