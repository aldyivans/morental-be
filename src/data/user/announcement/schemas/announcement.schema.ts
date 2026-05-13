import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type AnnouncementDocument = Announcement & Document;

@Schema()
export class Announcement {
  @Prop({ index: true })
  createdAt: string;

  @Prop()
  updatedAt: string;

  @Prop({ required: true })
  title: string;

  @Prop({ required: true })
  content: string;

  @Prop()
  imageUrl: string;

  @Prop()
  isUserLogs?: boolean;

  @Prop()
  isPopUpShow?: boolean;

  @Prop()
  isTutorial?: boolean;

  @Prop()
  userLogAnnouncementId?: string;

  @Prop({ required: true })
  category: string;

  @Prop({ required: true, default: false })
  joinableEvent: boolean;

  @Prop({ type: [String], default: [] })
  views: string[];


  @Prop({ type: [String], default: [] })
  images: string[];

  @Prop({ required: true })
  status: 'ACTIVE' | 'INACTIVE'

  @Prop({ type: Object })
  filter: {
    sortBy?: string;
    sortOrder?: "asc" | "desc";

    search?: string;
    country?: string;
    totalMod?: string;
    isInChat?: string;
  };

  @Prop({ type: Object })
  pic: any;

  @Prop({ type: Boolean, default: false })
  blastNotification?: boolean;
}

export const AnnouncementSchema = SchemaFactory.createForClass(Announcement);
