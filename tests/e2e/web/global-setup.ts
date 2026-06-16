import { startApiServer } from '../../support/api-server';
import { startTestPostgres } from '../../support/postgres';
import { startTestRedis } from '../../support/redis';
import { seedTestDatabase } from '../../support/seed';
import { startWebServer } from '../../support/web-server';
import { writeFileSync } from 'node:fs';
import path from 'node:path';

const runtimeFile = path.join(__dirname, '.runtime.json');

export default async function globalSetup() {
  const postgres = await startTestPostgres();
  const redis = await startTestRedis();

  try {
    const webOrigin = 'http://127.0.0.1:3000';
    await seedTestDatabase(postgres.databaseUrl);

    const api = await startApiServer({
      databaseUrl: postgres.databaseUrl,
      redisUrl: redis.redisUrl,
      trustedOrigins: [webOrigin, 'http://localhost:3000'],
    });
    const web = await startWebServer({
      apiOrigin: api.origin,
    });
    writeFileSync(
      runtimeFile,
      JSON.stringify(
        {
          apiOrigin: api.origin,
          databaseUrl: postgres.databaseUrl,
          redisUrl: redis.redisUrl,
          webOrigin: web.origin,
        },
        null,
        2,
      ),
    );

    return async () => {
      await web.stop();
      await api.stop();
      await redis.stop();
      await postgres.stop();
    };
  } catch (error) {
    await redis.stop();
    await postgres.stop();
    throw error;
  }
}
