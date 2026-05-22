import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import { IsLatitude, IsLongitude, IsNumber, Max, Min } from 'class-validator';

export class NearbyRestaurantsDto {
  @ApiProperty({ example: 12.565 })
  @Type(() => Number)
  @IsNumber()
  @Min(-90)
  @Max(90)
  @IsLatitude() //[-90, 90]
  latitude!: number;

  @ApiProperty({ example: 23.537 })
  @Type(() => Number)
  @IsNumber()
  @Min(-180)
  @Max(180)
  @IsLongitude() //[-180, 180]
  longitude!: number;
}
