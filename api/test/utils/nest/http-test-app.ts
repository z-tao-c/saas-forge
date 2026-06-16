import { type INestApplication, type Provider, type Type } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import { CacheService } from '@/src/modules/cache/service/cache.service';
import { LocalCacheProvider } from '@/src/modules/cache/provider/local-cache.provider';

type CreateHttpTestAppOptions = {
  controllers: Type<unknown>[];
  providers?: Provider[];
};

export async function createHttpTestApp({
  controllers,
  providers = [],
}: CreateHttpTestAppOptions): Promise<INestApplication> {
  const moduleRef = await Test.createTestingModule({
    controllers,
    providers: [
      {
        provide: CacheService,
        useValue: createTestCacheService(),
      },
      ...providers,
    ],
  }).compile();

  const app = moduleRef.createNestApplication();
  await app.init();
  return app;
}

export function createTestCacheService(): CacheService {
  return new CacheService(new LocalCacheProvider(), {
    ttl: 60,
    nullTtl: 5,
  });
}
