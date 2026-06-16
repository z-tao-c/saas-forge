import { closeDatabase, seedDatabase } from '@saas-forge/database';

export async function seedTestDatabase(connectionString: string) {
  try {
    await seedDatabase({ connectionString });
  } finally {
    await closeDatabase();
  }
}
