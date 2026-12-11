import { Module } from '@nestjs/common';
import { DrizzleModule } from '@nestjs/drizzle';
import { config } from 'dotenv';
import { drizzle } from 'drizzle-orm/node-postgres';
import { fileURLToPath } from 'node:url';
import * as schema from './schema.js';

config({ path: fileURLToPath(new URL('../../../../.env', import.meta.url)) });

const databaseUrl = process.env.DATABASE_URL;
if (!databaseUrl) {
  throw new Error('DATABASE_URL must be set to connect to PostgreSQL');
}

@Module({
  imports: [
    DrizzleModule.forRoot({
      drizzle,
      connection: databaseUrl,
      schema,
    }),
  ],
  exports: [DrizzleModule],
})
export class DatabaseModule {}
