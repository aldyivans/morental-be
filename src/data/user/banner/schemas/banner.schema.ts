import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BannerDocument = Banner & Document;

@Schema()
export class Banner {
  @Prop()
  createdAt: string;

  @Prop()
  updatedAt: string;

  @Prop()
  imageUrl: string;

  @Prop()
  title: string;

  @Prop()
  description: string;

  @Prop()
  link: string;
}

export const BannerSchema = SchemaFactory.createForClass(Banner);
