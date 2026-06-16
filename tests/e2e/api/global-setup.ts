import { startApiServer } from '../../support/api-server';
import { startTestPostgres } from '../../support/postgres';

export default async function globalSetup() {
  const postgres = await startTestPostgres();

  try {
    const api = await startApiServer({
      databaseUrl: postgres.databaseUrl,
    });

    return async () => {
      await api.stop();
      await postgres.stop();
    };
  } catch (error) {
    await postgres.stop();
    throw error;
  }
}
