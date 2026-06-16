import {
  expect,
  expectForbidden,
  loginAsAdmin,
  loginAsNormalUser,
  test,
} from '../fixtures';

test.describe('navigation', () => {
  test('opens dashboard and navigates through sidebar menus', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/dashboard');

    await expect(
      page.getByRole('main').getByRole('heading', { name: /dashboard/i }),
    ).toBeVisible();
    await page.getByRole('button', { name: /access control/i }).click();
    await page.getByRole('link', { name: /user management/i }).click();
    await expect(page).toHaveURL(/\/access\/user-management$/);
    await page.getByRole('link', { name: /role management/i }).click();
    await expect(page).toHaveURL(/\/access\/role-management$/);
  });

  test('renders 404 and no-permission pages', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/does-not-exist');
    await expect(page.getByRole('heading', { name: /page not found/i })).toBeVisible();

    await page.context().clearCookies();
    await loginAsNormalUser(page);
    await page.goto('/access/user-management');
    await expectForbidden(page);
  });

  test('opens and closes the mobile menu on a core page', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await loginAsAdmin(page);
    await page.goto('/dashboard');

    await page.getByRole('button', { name: /open sidebar/i }).click();
    const dashboardLink = page.getByRole('link', { name: /dashboard/i });
    await expect(dashboardLink).toBeVisible();
    await page.getByRole('button', { name: /close sidebar overlay/i }).click();
    await expect.poll(async () => {
      const box = await dashboardLink.boundingBox();
      return box ? box.x < 0 : true;
    }).toBeTruthy();
  });
});
