import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { RestaurantsService } from './restaurants.service';
import { CreateRestaurantDto } from './dtos/create-restaurant.dto';
import { ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { FindRestaurantsQueryDto } from './dtos/find-restaurants.dto';
import { NearbyRestaurantsDto } from './dtos/nearby-restaurant.dto';

@Controller('restaurants')
export class RestaurantsController {
  constructor(private readonly restaurantsService: RestaurantsService) {}

  @Post()
  @ApiResponse({
    status: 201,
    description: 'The restaurant has been successfully created.',
  })
  @ApiResponse({ status: 400, description: 'Bad Request.' })
  create(@Body() dto: CreateRestaurantDto) {
    return this.restaurantsService.create(dto);
  }

  @Get()
  @ApiResponse({
    status: 200,
    description: 'Found restaurants nearby',
  })
  @ApiOperation({ summary: 'Find all restaurants' })
  findAll(@Query() query: FindRestaurantsQueryDto) {
    return this.restaurantsService.findAll(query);
  }

  @Get('nearby')
  @ApiOperation({ summary: 'Find restaurants within 1KM radius' })
  findNearby(@Query() query: NearbyRestaurantsDto) {
    console.log('here');
    return this.restaurantsService.findNearby(query);
  }

  @ApiOperation({
    summary: 'Get restaurant by id or slug',
  })
  @ApiParam({
    name: 'identifier',
    description: 'Restaurant Mongo ObjectId OR slug',
    example: ' 665f1c2a9a1b2c3d4e5f6a7b OR alex-restaurant',
  })
  @ApiResponse({
    status: 200,
    description: 'Restaurant retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'Restaurant not found',
  })
  @Get(':identifier')
  findOne(@Param('identifier') identifier: string) {
    return this.restaurantsService.findOne(identifier);
  }
}
