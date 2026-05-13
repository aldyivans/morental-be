import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type NotificationDocument = NotificationAdmin & Document;

@Schema()
export class NotificationAdmin {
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

  @Prop({ required: true })
  recipientRole: string;

  @Prop()
  country?: string;

  @Prop({ required: true })
  claimId: string;
}

export const NotificationSchema = SchemaFactory.createForClass(NotificationAdmin);
