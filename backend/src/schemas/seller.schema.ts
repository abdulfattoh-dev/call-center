import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument, Types } from 'mongoose';

export type SellerDocument = HydratedDocument<Seller>;

export type SellerAvailability = 'available' | 'busy' | 'offline';

@Schema({ timestamps: true })
export class Seller {
  @Prop({ type: Types.ObjectId, ref: 'User', index: true })
  userId!: Types.ObjectId;

  @Prop({ required: true })
  phone!: string;

  @Prop({ type: String, enum: ['available', 'busy', 'offline'], default: 'offline' })
  availability!: SellerAvailability;

  @Prop({ type: Date, default: null })
  lastCallAt!: Date | null;

  @Prop({ type: Types.ObjectId, ref: 'CallLog', default: null })
  activeCallId!: Types.ObjectId | null;
}

export const SellerSchema = SchemaFactory.createForClass(Seller);

