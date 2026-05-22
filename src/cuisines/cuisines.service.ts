import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Cuisine, CuisineDocument } from './entities/cusisines.schema';
import { CreateCuisineDto } from './dtos/create-cuisine.dto';
import { PaginationDto } from 'src/common/dtos/pagination.dto.ts';
import { getPagination } from 'src/common/utils/pagination.util';

@Injectable()
export class CuisinesService {
  constructor(
    @InjectModel(Cuisine.name)
    private cuisineModel: Model<CuisineDocument>,
  ) {}

  create(dto: CreateCuisineDto) {
    return this.cuisineModel.create(dto);
  }

  async findAll(query: PaginationDto) {
    const { page = 1, limit = 10 } = query;

    const { skip } = getPagination(page, limit);

    const [data, total] = await Promise.all([
      this.cuisineModel.find().skip(skip).limit(limit),
      this.cuisineModel.countDocuments(),
    ]);

    return {
      data,
      meta: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        length: data.length,
      },
    };
  }
}
