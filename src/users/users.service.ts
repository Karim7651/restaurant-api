import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { User, UserDocument } from './entities/users.schema';
import { Model, Types } from 'mongoose';
import { CreateUserDto } from './dtos/create-user.dto';
import { RestaurantUserFollowDocument } from 'src/restaurants/entities/restaurant-user-follow.schema';
import { DuplicateException } from 'src/common/exceptions/duplidate.exception';

@Injectable()
export class UsersService {
  constructor(
    @InjectModel(User.name)
    private userModel: Model<UserDocument>,
    @InjectModel('RestaurantUserFollow')
    private followModel: Model<RestaurantUserFollowDocument>,
  ) {}

  async createUser(dto: CreateUserDto) {
    return this.userModel.create(dto);
  }

  async followRestaurant(userId: string, restaurantId: string) {
    const existingFollow = await this.followModel.findOne({
      userId: new Types.ObjectId(userId),
      restaurantId: new Types.ObjectId(restaurantId),
    });

    if (existingFollow) {
      throw new DuplicateException('This user already follows this restaurant');
    }

    return this.followModel.create({
      userId: new Types.ObjectId(userId),
      restaurantId: new Types.ObjectId(restaurantId),
    });
  }
}
