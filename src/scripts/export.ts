//@ts-nocheck
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { getConnectionToken } from '@nestjs/mongoose';
import { Connection } from 'mongoose';
import * as fs from 'fs';

async function main() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const connection = app.get<Connection>(getConnectionToken());
  const collection = connection.db.collection('brands');

  const docs = await collection.find({}).toArray();

  fs.writeFileSync(
    'brands-exported.json',
    JSON.stringify(docs, null, 2),
  );

  console.log(`✅ Exported ${docs.length} documents to brands-exported.json`);
  await app.close();
}

main().catch((err) => {
  console.error('❌ Export failed:', err);
  process.exit(1);
});