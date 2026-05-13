import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type SearchIndexDocument = SearchIndex & Document;

@Schema()
export class SearchIndex {
  @Prop()
  createdAt: string;

  @Prop()
  updatedAt: string;

  @Prop({ required: true, type: String, enum: ['claim', 'user', 'mod', 'lost_report', 'lost_finder'] })
  type: 'claim' | 'user' | 'mod' | 'lost_report' | 'lost_finder';

  @Prop({ required: true })
  refId: string;

  @Prop({ required: true })
  title: string;

  @Prop()
  subtitle?: string;

  @Prop({ required: true })
  keywords: string[];

  @Prop()
  status?: string;
}

export const SearchIndexSchema = SchemaFactory.createForClass(SearchIndex);
