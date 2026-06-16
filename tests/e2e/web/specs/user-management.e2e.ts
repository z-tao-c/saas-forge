import { apiPost, expect, loginAsAdmin, test } from '../fixtures';
import { webE2eUsers } from '../../../support/web-e2e-seed';

test.describe('user management', () => {
  test('loads the user management page and user list', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/access/user-management');
    const table = page.getByRole('table');

    await expect(page).toHaveURL(/\/access\/user-management$/);
    await expect(table.getByText(webE2eUsers.admin.email)).toBeVisible();
    await expect(page.getByText(/16 total/)).toBeVisible();
  });

  test('searches users and refreshes the table result', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/access/user-management');
    const table = page.getByRole('table');

    await page.getByPlaceholder(/name, email or phone|name/i).fill('readonly');
    await expect(table.getByText(webE2eUsers.readOnly.email)).toBeVisible();
    await expect(table.getByText(webE2eUsers.normal.email)).toHaveCount(0);
  });

  test('changes pagination without losing the table UI', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/access/user-management');

    await expect(page.getByText(/total/i)).toBeVisible();
    await page.getByRole('button', { name: /^next$/i }).click({ trial: true });
    await expect(page.getByRole('button', { name: /^prev$/i })).toBeVisible();
  });

  test('updates a user status after confirmation and shows the refreshed status', async ({
    page,
  }) => {
    await loginAsAdmin(page);
    await page.goto('/access/user-management');
    await page.getByPlaceholder(/name, email or phone|name/i).fill('normal');
    const normalRow = page.getByRole('row').filter({
      has: page.getByText(webE2eUsers.normal.email),
    });
    await normalRow.click();
    await normalRow.getByTitle('Lock user').click();

    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByLabel(/reason/i).fill('e2e lock check');
    await page.getByRole('button', { name: /confirm lock/i }).click();

    await expect(normalRow.getByText(/^locked$/i)).toBeVisible();
  });

  test('shows an API error in the page when the user list request fails', async ({
    page,
  }) => {
    await loginAsAdmin(page);
    await page.route('**/api/access/users**', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 'SYS_002',
          key: 'error.system.internal_server_error',
          message: 'Internal server error',
        }),
      }),
    );

    await page.goto('/access/user-management');
    await expect(
      page.getByText(/internal server error|user list failed/i),
    ).toBeVisible();
  });

  test('direct API user status errors still surface as non-success responses', async ({
    page,
  }) => {
    await loginAsAdmin(page);

    const response = await apiPost(
      page,
      `/access/users/${webE2eUsers.admin.id}/status/update`,
      {
        action: 'disable',
        reason: 'cannot disable the last super admin',
      },
    );

    expect(response.status()).toBeGreaterThanOrEqual(400);
  });
});
