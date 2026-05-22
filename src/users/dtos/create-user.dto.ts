import { ApiProperty } from '@nestjs/swagger';
import {
  IsEmail,
  IsString,
  IsArray,
  ArrayNotEmpty,
  IsMongoId,
  ArrayMinSize,
} from 'class-validator';
import { Type } from 'class-transformer';

export class CreateUserDto {
  @ApiProperty({
    example: 'karim@example.com',
  })
  @IsEmail()
  email!: string;

  @ApiProperty({
    example: 'Karim',
  })
  @IsString()
  firstName!: string;

  @ApiProperty({
    example: 'Shabaan',
  })
  @IsString()
  lastName!: string;

  @ApiProperty({
    example: ['665f1c2a9b1e8a001f8a1234', '665f1c2a9b1e8a001f8a5678'],
    description: 'Array of Cuisine ObjectIds',
    type: [String],
  })
  @IsArray()
  @ArrayNotEmpty()
  @IsMongoId({ each: true })
  @Type(() => String)
  @ArrayMinSize(1)
  favoriteCuisines!: string[];
}
