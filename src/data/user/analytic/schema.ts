import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AnalyticDocument = Analytic & Document;

@Schema()
export class Analytic {
  @Prop()
  createdAt: string;

  @Prop()
  type: string;

  @Prop()
  action: string;

  @Prop()
  refId: string;

  @Prop()
  country: string;
}

export const AnalyticSchema = SchemaFactory.createForClass(Analytic);
