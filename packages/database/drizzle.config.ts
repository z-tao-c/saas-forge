import { defineConfig } from 'drizzle-kit';
import { loadEnv } from '@saas-forge/shared';

loadEnv();
export default defineConfig({
  dialect: 'postgresql',
  schema: './src/db/schema/index.ts',
  out: './drizzle',
  dbCredentials: {
    url: process.env.DATABASE_URL ?? '',
  },
  strict: true,
  verbose: true,
});
