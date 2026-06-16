import { expect, loginAsAdmin, test } from '../fixtures';

test.describe('i18n', () => {
  test('keeps English on login and dashboard after refresh', async ({ page }) => {
    await page.context().addCookies([
      {
        name: 'saas-forge-locale',
        value: 'en-US',
        domain: '127.0.0.1',
        path: '/',
      },
    ]);

    await page.goto('/login');
    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(
      page.getByRole('heading', { name: /sign in to your account/i }),
    ).toBeVisible();

    await loginAsAdmin(page);
    await page.goto('/dashboard');
    await page.reload();

    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
    await expect(
      page.getByRole('main').getByRole('heading', { name: /dashboard/i }),
    ).toBeVisible();
  });

  test('switches to Chinese copy and persists after refresh', async ({
    page,
  }) => {
    await page.context().addCookies([
      {
        name: 'saas-forge-locale',
        value: 'zh-CN',
        domain: '127.0.0.1',
        path: '/',
      },
    ]);

    await page.goto('/login');
    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(
      page.getByRole('heading', { name: /登录你的账号/ }),
    ).toBeVisible();

    await loginAsAdmin(page);
    await page.goto('/dashboard');
    await page.reload();

    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(
      page.getByRole('main').getByRole('heading', { name: /仪表盘/ }),
    ).toBeVisible();
  });
});
