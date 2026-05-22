import { Injectable, NotFoundException } from '@nestjs/common';
import { Restaurant, RestaurantDocument } from './entities/restaurant.schema';
import { Model, Types } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { CreateRestaurantDto } from './dtos/create-restaurant.dto';
import { getPagination } from 'src/common/utils/pagination.util';
import { FindRestaurantsQueryDto } from './dtos/find-restaurants.dto';
import { NearbyRestaurantsDto } from './dtos/nearby-restaurant.dto';

@Injectable()
export class RestaurantsService {
  constructor(
    @InjectModel(Restaurant.name)
    private restaurantModel: Model<RestaurantDocument>,
  ) {}

  async create(dto: CreateRestaurantDto) {
    return this.restaurantModel.create(dto);
  }

  async findAll(query: FindRestaurantsQueryDto) {
    const { page = 1, limit = 10, cuisineId } = query;

    const { skip } = getPagination(page, limit);

    const filter = cuisineId ? { cuisines: cuisineId } : {};

    const [data, total] = await Promise.all([
      this.restaurantModel
        .find(filter)
        .skip(skip)
        .limit(limit)
        .populate('cuisines'),
      this.restaurantModel.countDocuments(filter),
    ]);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    };
  }

  async findOne(identifier: string) {
    const isObjectId = Types.ObjectId.isValid(identifier);

    const restaurant = await this.restaurantModel
      .findOne(isObjectId ? { _id: identifier } : { slug: identifier })
      .populate('cuisines');

    if (!restaurant) {
      throw new NotFoundException('Restaurant not found');
    }

    return restaurant;
  }

  async findNearby(query: NearbyRestaurantsDto) {
    const { longitude, latitude } = query;

    const restaurants = await this.restaurantModel.aggregate([
      {
        $geoNear: {
          near: {
            type: 'Point',
            coordinates: [longitude, latitude],
          },
          distanceField: 'distance',
          spherical: true,
          maxDistance: 1000, // in meteres by default
        },
      },
      {
        $lookup: {
          from: 'cuisines',
          localField: 'cuisines',
          foreignField: '_id',
          as: 'cuisines',
        },
      },
    ]);

    return {
      data: restaurants,
      meta: {
        count: restaurants.length,
      },
    };
  }
}
