import { HydratedDocument, Types } from 'mongoose';
import { Schema, Prop, SchemaFactory } from '@nestjs/mongoose';
import { User } from 'src/users/entities/users.schema';
import { Restaurant } from './restaurant.schema';

export type RestaurantUserFollowDocument =
  HydratedDocument<RestaurantUserFollow>;

@Schema()
export class RestaurantUserFollow {
  @Prop({ required: true, type: Types.ObjectId, ref: User.name })
  userId!: Types.ObjectId;

  @Prop({ required: true, type: Types.ObjectId, ref: Restaurant.name })
  restaurantId!: Types.ObjectId;
}

export const RestaurantUserFollowSchema =
  SchemaFactory.createForClass(RestaurantUserFollow);

RestaurantUserFollowSchema.index(
  { userId: 1, restaurantId: 1 },
  { unique: true }, // enforce unique constraint so users can't follow same restaurant twice
);
