import { HydratedDocument, Types } from 'mongoose';
import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import slugify from 'slugify';

export type RestaurantDocument = HydratedDocument<Restaurant>;

@Schema()
export class Restaurant {
  @Prop({
    required: [true, 'English name is required'],
    unique: true,
  })
  nameEn!: string;

  @Prop({ required: [true, 'Arabic name is required'], unique: true })
  nameAr!: string;

  @Prop({ trim: true })
  slug!: string;

  @Prop({
    required: [true, 'Cuisines are required'],
    type: [{ type: Types.ObjectId, ref: 'Cuisine' }],
    validate: [
      (val: Types.ObjectId[]) => val.length >= 1 && val.length <= 3,
      'Restaurant must have between 1 and 3 cuisines',
    ],
  })
  cuisines!: Types.ObjectId[];

  @Prop({
    type: {
      type: String,
      enum: ['Point'],
      required: [true, 'Location type is required and must be Point'],
    },
    coordinates: {
      type: [Number],
      required: [true, 'Coordinates are required'],
    },
  })
  location!: {
    type: 'Point';
    coordinates: [number, number];
  };
}

export const RestaurantSchema = SchemaFactory.createForClass(Restaurant);

RestaurantSchema.pre<RestaurantDocument>('save', function () {
  if (!this.isModified('nameEn')) {
    return;
  }
  this.slug = slugify(this.nameEn);
});

RestaurantSchema.index({ location: '2dsphere' });
RestaurantSchema.index({ cuisines: 1 }); //for quick lookup restaurants by cuisine
RestaurantSchema.index({ slug: 1 }); //for quick lookup restaurants by slug which is usaully used in front-end to make url
//SEO friendly
