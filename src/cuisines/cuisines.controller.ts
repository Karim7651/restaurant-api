import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CuisinesService } from './cuisines.service';
import { CreateCuisineDto } from './dtos/create-cuisine.dto';
import { ApiTags, ApiResponse } from '@nestjs/swagger';
import { PaginationDto } from 'src/common/dtos/pagination.dto.ts';

@ApiTags('Cuisines')
@Controller('cuisines')
export class CuisinesController {
  constructor(private readonly cuisinesService: CuisinesService) {}

  @Post()
  @ApiResponse({ status: 201, description: 'Cuisine created successfully' })
  create(@Body() dto: CreateCuisineDto) {
    return this.cuisinesService.create(dto);
  }

  @Get()
  findAll(@Query() query: PaginationDto) {
    return this.cuisinesService.findAll(query);
  }
}
