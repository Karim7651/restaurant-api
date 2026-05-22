import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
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

  async getRecommendations(userId: string) {
    if (!Types.ObjectId.isValid(userId)) {
      throw new BadRequestException('Invalid user ID');
    }

    const userObjectId = new Types.ObjectId(userId);
    const user = await this.userModel.findById(userObjectId);

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const result = await this.userModel.aggregate([
      {
        $match: { _id: userObjectId },
      },
      //find similar users
      {
        $lookup: {
          from: 'users',
          let: {
            cuisines: '$favoriteCuisines',
            currentUserId: '$_id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $and: [
                    //exclude current user
                    {
                      $ne: ['$_id', '$$currentUserId'],
                    },

                    //must follow same at least one similar cuisne
                    {
                      $gt: [
                        {
                          $size: {
                            $setIntersection: [
                              '$favoriteCuisines',
                              '$$cuisines',
                            ],
                          },
                        },
                        0,
                      ],
                    },
                  ],
                },
              },
            },

            {
              $project: {
                _id: 1,
                firstName: 1,
                lastName: 1,
                email: 1,
                favoriteCuisines: 1,
              },
            },
          ],
          as: 'similarUsers',
        },
      },
      //get restaurants followed by other users
      {
        $lookup: {
          from: 'restaurantuserfollows',
          let: {
            userIds: '$similarUsers._id',
          },
          pipeline: [
            {
              $match: {
                $expr: {
                  $in: ['$userId', '$$userIds'],
                },
              },
            },
          ],
          as: 'follows',
        },
      },
      {
        $lookup: {
          from: 'restaurants',
          localField: 'follows.restaurantId',
          foreignField: '_id',
          as: 'recommendedRestaurants',
        },
      },
      {
        $project: {
          _id: 0,
          similarUsers: 1,
          recommendedRestaurants: 1,
        },
      },
    ]);

    // eslint-disable-next-line @typescript-eslint/no-unsafe-return
    return (
      result[0] || {
        similarUsers: [],
        recommendedRestaurants: [],
      }
    );
  }
}
