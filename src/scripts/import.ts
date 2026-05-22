import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection, Types } from 'mongoose';
import badData from './badData.json';

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const connection = app.get<Connection>(getConnectionToken());
  const collection = connection.db!.collection('brands');

  const existingCount = await collection.countDocuments();
  if (existingCount > 0) {
    console.log(`already imported`);
    await app.close();
    return;
  }

  // eslint-disable-next-line @typescript-eslint/no-unsafe-return
  const docs = (badData as any[]).map((brand) => ({
    ...brand,
    // eslint-disable-next-line @typescript-eslint/no-unsafe-argument, @typescript-eslint/no-unsafe-member-access
    _id: new Types.ObjectId(brand._id.$oid),
  }));

  await collection.insertMany(docs);
  console.log(`Imported ${docs.length}`);

  await app.close();
}

main().catch((err) => {
  console.error('Import failed:', err);
  process.exit(1);
});
