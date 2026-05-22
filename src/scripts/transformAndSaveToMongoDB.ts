//@ts-nocheck

import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getConnectionToken, getModelToken } from '@nestjs/mongoose';
import { Connection, Model } from 'mongoose';
import { Brand } from '../entities/brand-schema';

const MIN_YEAR = 1600;
const MIN_LOCATIONS = 1;

function findBrandName(doc: any): string | null {
  if (doc.brandName && typeof doc.brandName === 'string')
    return doc.brandName.trim();
  if (doc.brand?.name && typeof doc.brand.name === 'string')
    return doc.brand.name.trim();
  return null;
}

function findYearFounded(doc: any): number {
  const potentialCandidates = [doc.yearFounded, doc.yearCreated, doc.yearsFounded];

  for (const val of potentialCandidates) {
    const convertedNumber = Number(val); // null => Number(null) => 0 (safe) => move to other field
    if (!isNaN(convertedNumber) && convertedNumber >= MIN_YEAR && convertedNumber <= new Date().getFullYear()) {
      return convertedNumber;
    }
  }
  return MIN_YEAR; //fallback if it doesn't exist
}

function findHeadquarters(doc: any): string | null {
  if (doc.headquarters && typeof doc.headquarters === 'string')
    return doc.headquarters.trim();
  if (doc.hqAddress && typeof doc.hqAddress === 'string')
    return doc.hqAddress.trim();
  return null;
}

function findNumberOfLocations(doc: any): number {
  //if a not a valid number string fallback to 1
  const num = Number(doc.numberOfLocations); 
  if (!isNaN(num) && num >= MIN_LOCATIONS) return num;
  return MIN_LOCATIONS;
}

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const connection = app.get<Connection>(getConnectionToken());
  const brandModel = app.get<Model<Brand>>(getModelToken(Brand.name));
  const collection = connection.db!.collection('brands');
  const badDocs = await collection.find({}).toArray();

  console.log(`Found ${badDocs.length} documents to transform`);

  for (const doc of badDocs) {
    const brandName = findBrandName(doc);
    const headquarters = findHeadquarters(doc);
    const yearFounded = findYearFounded(doc);
    const numberOfLocations = findNumberOfLocations(doc);

    if (!brandName) {
      console.warn(`${doc._id} — has a brandName issue`);
      continue;
    }

    if (!headquarters) {
      console.warn(`${doc._id} — has a headquarters issue`);
      continue;
    }

    const fixed = {
      brandName,
      yearFounded,
      headquarters,
      numberOfLocations,
    };

    //validate
    const instance = new brandModel({ _id: doc._id, ...fixed });
    try {
      await instance.validate();
    } catch (err:Error) {
      const message = err.message;
      console.error(`Validation failed for ${doc._id}:  `, message);
      continue;
    }

    await collection.updateOne(
      { _id: doc._id },
      {
        $set: fixed,
        $unset: { //remove all fields that aren't defined in schema
          yearCreated: '',
          yearsFounded: '',
          hqAddress: '',
          brand: '', //brand.name object is empty now
        },
      },
    );

    console.log(`fixed: ${doc._id} — ${brandName}, ${yearFounded}, ${headquarters}, ${numberOfLocations}`);
  }
  console.log('fixed everything');
  await app.close();
}

main().catch((err) => {
  console.error('entire fixing process failed:  ', err);
  process.exit(1);
});
