import { HydratedDocument } from 'mongoose';
import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';

export type CuisineDocument = HydratedDocument<Cuisine>;

@Schema()
export class Cuisine {
  @Prop({
    required: true,
    unique: true,
    trim: true,
    minlength: 3,
    maxlength: 50,
  })
  name!: string;
}
export const CuisineSchema = SchemaFactory.createForClass(Cuisine);
