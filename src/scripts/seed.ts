//@ts-nocheck
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getModelToken } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Brand } from '../entities/brand-schema';
import { faker } from '@faker-js/faker';
const YEAR_NOW = new Date().getFullYear();

const seeds = [
  {
    case: 'With minimum yearfounded',
    data: {
      brandName: faker.company.name(),
      yearFounded: 1600,
      headquarters: faker.location.city(),
      numberOfLocations: faker.number.int({ min: 1, max: 10 }),
    },
  },

  {
    case: 'With maximum yearfounded',
    data: {
      brandName: faker.company.name(),
      yearFounded: YEAR_NOW,
      headquarters: faker.location.city(),
      numberOfLocations: faker.number.int({ min: 1 }),
    },
  },

  {
    case: 'With minimum numberOfLocations',
    data: {
      brandName: faker.company.name(),
      yearFounded: 2006,
      headquarters: faker.location.city(),
      numberOfLocations: 1,
    },
  },

  {
    case: 'With a very high numberOfLocations',
    data: {
      brandName: faker.company.name(),
      yearFounded: 2006,
      headquarters: faker.location.city(),
      numberOfLocations: 1000000000,
    },
  },

  {
    case: 'Very long brandName',
    data: {
      brandName: faker.string.alpha(1000),
      yearFounded: 2006,
      headquarters: faker.location.city(),
      numberOfLocations: 1,
    },
  },

  {
    case: 'Very short brand name',
    data: {
      brandName: faker.string.alpha(1),
      yearFounded: 2006,
      headquarters: faker.location.city(),
      numberOfLocations: 1,
    },
  },

  {
    case: 'Minimums',
    data: {
      brandName: faker.string.alpha(1),
      yearFounded: 1600,
      headquarters: faker.string.alpha(1),
      numberOfLocations: 1,
    },
  },

  {
    case: 'Maximums',
    data: {
      brandName: faker.string.alpha(1000),
      yearFounded: YEAR_NOW,
      headquarters: faker.string.alpha(1000),
      numberOfLocations: 50000,
    },
  },

  {
    case: 'Trying arabic characters in brand name',
    data: {
      brandName: 'شركة النصر',
      yearFounded: 2006,
      headquarters: faker.location.city(),
      numberOfLocations: 50000,
    },
  },

  {
    case: 'trying arabic characters in headquarters',
    data: {
      brandName: faker.string.alpha(19),
      yearFounded: 2006,
      headquarters: 'الاسكندرية',
      numberOfLocations: 20,
    },
  },
];

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const brandModel = app.get<Model<Brand>>(getModelToken(Brand.name));

  for (const { data } of seeds) {
    const instance = new brandModel(data);
    await instance.validate();
    await instance.save();
  }

  console.log('done seeding');
  await app.close();
}

main().catch((err) => {
  console.error('entire seeding failed :  ', err);
  process.exit(1);
});
