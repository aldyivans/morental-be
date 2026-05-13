import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type InternalConfigDocument = InternalConfig & Document;

@Schema()
export class InternalConfig {
  @Prop()
  mailMonitor: boolean;

  @Prop()
  event: boolean;

  @Prop()
  mailAnnouncement: boolean;

  @Prop()
  discussionWithTemplate: boolean;

  @Prop()
  discussionTemplate: string;

  @Prop()
  helpChatTemplate: string;

  @Prop()
  hexInfoTemplate: string;
}

export const InternalConfigSchema = SchemaFactory.createForClass(InternalConfig);
