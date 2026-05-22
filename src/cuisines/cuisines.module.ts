import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';

import { Cuisine, CuisineSchema } from './entities/cusisines.schema';
import { CuisinesController } from './cuisines.controller';
import { CuisinesService } from './cuisines.service';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Cuisine.name, schema: CuisineSchema }]),
  ],
  controllers: [CuisinesController],
  providers: [CuisinesService],
  exports: [MongooseModule],
})
export class CuisinesModule {}
