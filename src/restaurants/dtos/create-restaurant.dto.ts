import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsObject,
  IsString,
  ValidateNested,
} from 'class-validator';
import { ApiProperty } from 'node_modules/@nestjs/swagger/dist/decorators/api-property.decorator';

class LocationDto {
  @ApiProperty({
    example: 'Point',
    description: 'GeoJSON type (must be Point)',
  })
  @IsString()
  type!: 'Point';

  @ApiProperty({
    example: [22.132231, 36.234432],
    description: 'Coordinates in [lng, lat] format',
    type: [Number],
  })
  @IsArray()
  coordinates!: number[];
}
export class CreateRestaurantDto {
  @ApiProperty({
    example: 'KFC',
    description: 'Restaurant name in English',
  })
  @IsString()
  nameEn!: string;

  @ApiProperty({
    example: 'كنتاكي',
    description: 'Restaurant name in Arabic',
  })
  @IsString()
  nameAr!: string;

  @ApiProperty({
    example: ['64f1c2a9a1b2c3d4e5f6a7b8'],
    description: 'Array of cuisine object ids at least 1 and at most 3',
    type: [String],
  })
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(3)
  cuisines!: string[];

  @ApiProperty({
    description: 'Restaurant geo location (GeoJSON Point)',
    type: LocationDto,
  })
  @ValidateNested()
  @Type(() => LocationDto)
  @IsObject()
  location!: {
    type: 'Point';
    coordinates: number[];
  };
}
