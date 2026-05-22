import { Controller, Post, Body, Param } from '@nestjs/common';
import { UsersService } from './users.service';
import { CreateUserDto } from './dtos/create-user.dto';
import { ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post()
  createUser(@Body() dto: CreateUserDto) {
    return this.usersService.createUser(dto);
  }
  @Post(':userId/restaurants/:restaurantId')
  @ApiOperation({ summary: 'User follows a restaurant' })
  @ApiResponse({
    status: 201,
    description: 'Restaurant followed successfully',
  })
  @ApiParam({ name: 'userId', example: '665f1c2a9b1e8a001f8a1234' })
  @ApiParam({ name: 'restaurantId', example: '665f1c2a9b1e8a001f8a5678' })
  follow(
    @Param('userId') userId: string,
    @Param('restaurantId') restaurantId: string,
  ) {
    return this.usersService.followRestaurant(userId, restaurantId);
  }
}
