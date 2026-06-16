import {
  clearSession,
  expect,
  expectRedirectToLogin,
  loginAsAdmin,
  loginByUi,
  logout,
  test,
} from '../fixtures';
import { webE2eUsers } from '../../../support/web-e2e-seed';

test.describe('auth', () => {
  test('redirects anonymous users from protected pages to login', async ({
    page,
  }) => {
    await page.goto('/dashboard');

    await expectRedirectToLogin(page);
    await expect(page).toHaveURL(/redirectTo=%2Fdashboard/);
  });

  test('allows an administrator to sign in through the real UI', async ({
    page,
  }) => {
    await loginByUi(page, webE2eUsers.admin.email);

    await expect(page.getByRole('main').getByRole('heading', { name: /dashboard/i })).toBeVisible();
  });

  test('shows a localized error when login fails', async ({ page }) => {
    await page.goto('/login');
    await page.getByLabel(/email|邮箱/i).fill(webE2eUsers.admin.email);
    await page.getByLabel(/password|密码/i).fill('wrong-password');
    await page.getByRole('button', { name: /sign in with email|邮箱/i }).click();

    await expect(
      page.getByText(/invalid email or password|邮箱或密码/i),
    ).toBeVisible();
    await expect(page).toHaveURL(/\/login/);
  });

  test('keeps the session after a page refresh', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/dashboard');
    await page.reload();

    await expect(page).toHaveURL(/\/dashboard$/);
    await expect(page.getByRole('main').getByRole('heading', { name: /dashboard/i })).toBeVisible();
  });

  test('prevents access after logout', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/dashboard');

    await logout(page);
    await page.goto('/dashboard');
    await expectRedirectToLogin(page);
  });

  test('redirects to login after the session cookie is removed', async ({
    page,
  }) => {
    await loginAsAdmin(page);
    await page.goto('/dashboard');
    await clearSession(page);

    await page.goto('/dashboard');
    await expectRedirectToLogin(page);
  });
});
