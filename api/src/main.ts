import './common/config/env.js';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { runStartupChecks } from './common/startup-checks/startup-check.runner.js';

async function bootstrap() {
  const app = await NestFactory.create(AppModule, {
    logger: ['error', 'warn'],
    bodyParser: false,
  });

  app.setGlobalPrefix('api');
  app.enableShutdownHooks();
  const trustedOrigins = process.env.TRUSTED_ORIGINS?.split(',').map((item) => item.trim()).filter(Boolean);
  if (trustedOrigins) {
    app.enableCors({
      origin: trustedOrigins,
      credentials: true,
    });
  }

  await runStartupChecks();

  const port = process.env.PORT ?? 4000;
  await app.listen(port);
}

void bootstrap();
