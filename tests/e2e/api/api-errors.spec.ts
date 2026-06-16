import { expect, test } from '@playwright/test';
import { ERROR_CODES, type AppError } from '@saas-forge/contracts/error';

test.describe('api app error contract', () => {
  test('returns AppError for protected routes without a session', async ({
    request,
  }) => {
    const response = await request.get('access/role-tree');
    const body = (await response.json()) as AppError;

    expect(response.status()).toBe(403);
    expect(body).toEqual(ERROR_CODES.FORBIDDEN);
  });

  test('returns AppError for unknown routes', async ({ request }) => {
    const response = await request.get('__e2e_missing_route__');
    const body = (await response.json()) as AppError;

    expect(response.status()).toBe(404);
    expect(body).toEqual(ERROR_CODES.RESOURCE_NOT_FOUND);
  });
});
