import { IsString, MinLength, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateCuisineDto {
  @ApiProperty({
    example: 'Asian',
    description: 'Cuisine name has to be unique',
  })
  @IsString()
  @MinLength(3)
  @MaxLength(50)
  name!: string;
}
