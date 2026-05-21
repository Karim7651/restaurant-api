import { IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';
import { PaginationDto } from '../../common/dtos/pagination.dto.ts';

export class FindRestaurantsQueryDto extends PaginationDto {
  @ApiPropertyOptional({
    description: 'Filter by cuisine ObjectId',
    example: '64f1c2a9a1b2c3d4e5f6a7b8',
  })
  @IsOptional()
  @IsString()
  cuisineId?: string;
}
