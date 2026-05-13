import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type BankDocument = Bank & Document;

@Schema()
export class Bank {
  @Prop()
  createdAt: string;

  @Prop()
  updatedAt: string;

  @Prop({ required: true })
  name: string;

  @Prop({ required: true })
  bankName: string;

  @Prop({ required: true })
  bankAccount: string;
}

export const BankSchema = SchemaFactory.createForClass(Bank);
