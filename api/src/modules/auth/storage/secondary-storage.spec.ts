import type { CacheService } from '../../cache/service/cache.service';
import {
  createAuthSecondaryStorage,
  createCacheSecondaryStorage,
} from './secondary-storage';

const originalEnv = process.env;

describe('auth secondary storage', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    process.env = {
      ...originalEnv,
    };
    delete process.env.BETTER_AUTH_USE_SECONDARY_STORAGE;
    delete process.env.AUTH_SECONDARY_STORAGE_PREFIX;
  });

  afterAll(() => {
    process.env = originalEnv;
  });

  it('does not configure secondary storage by default', () => {
    expect(createAuthSecondaryStorage(createCacheServiceMock())).toBeUndefined();
  });

  it('configures secondary storage when BETTER_AUTH_USE_SECONDARY_STORAGE is true', () => {
    process.env.BETTER_AUTH_USE_SECONDARY_STORAGE = 'true';

    expect(createAuthSecondaryStorage(createCacheServiceMock())).toBeDefined();
  });

  it('adapts cache service to better-auth secondary storage', async () => {
    const cacheService = createCacheServiceMock();
    const secondaryStorage = createCacheSecondaryStorage(
      cacheService,
      'auth:secondary:',
    );

    await secondaryStorage.set('session:1', 'cached', 30);
    await secondaryStorage.get('session:1');
    await secondaryStorage.delete('session:1');

    expect(cacheService.set).toHaveBeenCalledWith(
      'auth:secondary:session:1',
      'cached',
      { ttl: 30 },
    );
    expect(cacheService.get).toHaveBeenCalledWith(
      'auth:secondary:session:1',
    );
    expect(cacheService.del).toHaveBeenCalledWith(
      'auth:secondary:session:1',
    );
  });
});

function createCacheServiceMock(): jest.Mocked<
  Pick<CacheService, 'get' | 'set' | 'del'>
> {
  return {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  };
}
