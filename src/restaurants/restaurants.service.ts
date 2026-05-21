import { Injectable } from '@nestjs/common';
import { Restaurant, RestaurantDocument } from './entities/restaurant.schema';
import { Model } from 'mongoose';
import { InjectModel } from '@nestjs/mongoose';
import { CreateRestaurantDto } from './dtos/create-restaurant.dto';
import { getPagination } from 'src/common/utils/pagination.util';
import { FindRestaurantsQueryDto } from './dtos/find-restaurants.dto';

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
      this.restaurantModel.find(filter).skip(skip).limit(limit),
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
}
