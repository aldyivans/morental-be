import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type NotifSubscriptionDocument = NotifSubscription & Document;

@Schema()
export class NotifSubscription {
  @Prop()
  createdAt: string;

  @Prop()
  updatedAt: string;

  @Prop({ type: Object })
  subscription: any;

  @Prop({ type: String, ref: 'User' })
  userId: string;
}

export const NotifSubscriptionSchema = SchemaFactory.createForClass(NotifSubscription);
