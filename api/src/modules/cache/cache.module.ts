import { DynamicModule, Global, Module } from '@nestjs/common';
import {
  CACHE_PROVIDER,
  CACHE_SERVICE_DEFAULTS,
  CacheService,
} from './service/cache.service';
import { getCacheRuntimeConfig } from './cache.config';
import type { CacheModuleOptions } from './service/cache.types';

@Global()
@Module({})
export class CacheModule {
  static forRoot(): DynamicModule {
    const cacheRuntimeConfig = getCacheRuntimeConfig();

    return CacheModule.register(cacheRuntimeConfig.cacheModuleOptions);
  }

  static register(options: CacheModuleOptions): DynamicModule {
    return {
      module: CacheModule,
      providers: [
        {
          provide: CACHE_PROVIDER,
          useValue: options.provider,
        },
        {
          provide: CACHE_SERVICE_DEFAULTS,
          useValue: options.defaults,
        },
        CacheService,
      ],
      exports: [CACHE_PROVIDER, CACHE_SERVICE_DEFAULTS, CacheService],
    };
  }
}
