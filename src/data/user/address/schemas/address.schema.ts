import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AddressDocument = Address & Document;

@Schema()
export class Address {
  @Prop()
  createdAt: string;

  @Prop()
  updatedAt: string;

  @Prop({ required: true })
  recipientName: string;

  @Prop({ required: true })
  addressLabel: string;

  @Prop({ required: true })
  phoneNumber: string;

  @Prop({ required: true })
  fullAddress: string;

  @Prop({ required: true })
  province: string;

  @Prop()
  provinceId?: string;

  @Prop({ required: true })
  city: string;

  @Prop({ required: true })
  subdistrict: string;

  @Prop({ required: true })
  zipCode: string;

  @Prop({ required: true })
  note: string;

  @Prop({ default: "0" })
  isPrimary: "1" | "0";

  @Prop({ type: String, ref: 'User' })
  owner?: string;
}

export const AddressSchema = SchemaFactory.createForClass(Address);
