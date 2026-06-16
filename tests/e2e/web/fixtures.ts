import { expect, test as base, type Page } from '@playwright/test';
import {
  seedWebE2eDatabase,
  WEB_E2E_PASSWORD,
  webE2eUsers,
} from '../../support/web-e2e-seed';
import { flushRedis } from '../../support/redis';
import { readWebE2eRuntime } from './runtime';

export const test = base.extend<{ apiOrigin: string }>({
  apiOrigin: async ({}, use) => {
    await use(readWebE2eRuntime().apiOrigin);
  },
});

test.beforeEach(async ({ context, page }) => {
  const runtime = readWebE2eRuntime();
  await page.setViewportSize({ width: 1440, height: 900 });
  await context.clearCookies();
  await seedWebE2eDatabase(runtime.databaseUrl);
  await flushRedis(runtime.redisUrl);
});

export { expect };

export async function loginAsAdmin(page: Page) {
  await loginByApi(page, webE2eUsers.admin.email);
}

export async function loginAsNormalUser(page: Page) {
  await loginByApi(page, webE2eUsers.normal.email);
}

export async function loginAsRole(page: Page, roleKey: keyof typeof roleUsers) {
  await loginByApi(page, roleUsers[roleKey]);
}

export async function loginByUi(page: Page, email: string) {
  await page.goto('/login');
  await page.getByLabel(/email|邮箱/i).fill(email);
  await page.getByLabel(/password|密码/i).fill(WEB_E2E_PASSWORD);
  await page.getByRole('button', { name: /sign in with email|邮箱/i }).click();
  await expect(page).toHaveURL(/\/dashboard$/);
}

export async function logout(page: Page) {
  await page
    .getByRole('button', { name: /admin|normal|read only|role manager/i })
    .click();
  await page
    .getByRole('button', { name: /sign out|logout|退出|登出/i })
    .click();
  await expectRedirectToLogin(page);
}

export async function clearSession(page: Page) {
  await page.context().clearCookies();
}

export async function expectRedirectToLogin(page: Page) {
  await expect(page).toHaveURL(/\/login/);
}

export async function expectForbidden(page: Page) {
  await expect(page).toHaveURL(/\/unauthorized/);
  await expect(
    page.getByRole('heading', { name: /access denied/i }),
  ).toBeVisible();
}

export async function apiPost(page: Page, path: string, body: unknown) {
  const runtime = readWebE2eRuntime();
  return page.request.post(`${runtime.apiOrigin}/api${path}`, {
    data: body,
    headers: {
      Origin: runtime.webOrigin,
    },
  });
}

export async function apiGet(page: Page, path: string) {
  const runtime = readWebE2eRuntime();
  return page.request.get(`${runtime.apiOrigin}/api${path}`, {
    headers: {
      Origin: runtime.webOrigin,
    },
  });
}

async function loginByApi(page: Page, email: string) {
  const runtime = readWebE2eRuntime();
  const response = await page.request.post(
    `${runtime.apiOrigin}/api/auth/sign-in/email`,
    {
      data: {
        email,
        password: WEB_E2E_PASSWORD,
        rememberMe: true,
      },
      headers: {
        Origin: runtime.webOrigin,
      },
    },
  );

  expect(response.ok()).toBeTruthy();
}

const roleUsers = {
  normal: webE2eUsers.normal.email,
  readOnly: webE2eUsers.readOnly.email,
  roleManager: webE2eUsers.roleManager.email,
} as const;
