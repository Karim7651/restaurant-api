import { Module } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service';
import { RestaurantsController } from './restaurants.controller';
import { Restaurant, RestaurantSchema } from './entities/restaurant.schema';
import { MongooseModule } from '@nestjs/mongoose';
import { CuisinesModule } from '../cuisines/cuisines.module';
import {
  RestaurantUserFollow,
  RestaurantUserFollowSchema,
} from './entities/restaurant-user-follow.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Restaurant.name,
        schema: RestaurantSchema,
      },
      { name: RestaurantUserFollow.name, schema: RestaurantUserFollowSchema },
    ]),
    CuisinesModule,
  ],
  exports: [MongooseModule],
  controllers: [RestaurantsController],
  providers: [RestaurantsService],
})
export class RestaurantsModule {}
