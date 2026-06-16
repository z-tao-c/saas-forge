import { expect, loginAsAdmin, test } from '../fixtures';

test.describe('validation i18n', () => {
  test('renders backend Zod validation details from a role form submission', async ({
    page,
  }) => {
    await loginAsAdmin(page);
    await page.route('**/api/access/roles', (route) =>
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 'VAL_001',
          key: 'error.validation.failed',
          message: 'Validation failed',
          details: [
            {
              key: 'validation.required',
              message: 'Required',
              args: { field: 'name' },
            },
            {
              key: 'validation.type.invalid',
              message: 'Invalid type',
              args: { field: 'rank' },
            },
            {
              key: 'validation.string.minLength',
              message: 'Too small',
              args: { field: 'code', minLength: 3 },
            },
            {
              key: 'validation.string.maxLength',
              message: 'Too big',
              args: { field: 'description', maxLength: 10 },
            },
            {
              key: 'validation.string.email',
              message: 'Invalid email',
              args: { field: 'email' },
            },
            {
              key: 'error.role.code_exists',
              message: 'Role code already exists',
            },
          ],
        }),
      }),
    );

    await page.goto('/access/role-management');
    await page.getByRole('button', { name: /root/i }).click();
    await page.getByLabel(/name/i).fill('E2E Validation Role');
    await page.getByLabel(/code/i).fill('e2e_validation_role');
    await page.getByLabel(/rank/i).fill('10');
    await page.getByRole('button', { name: /submit/i }).click();

    await expect(page.getByText(/validation failed/i)).toBeVisible();
    await expect(page.getByText(/name.*required|name.*empty/i)).toBeVisible();
    await expect(page.getByText(/rank.*type/i)).toBeVisible();
    await expect(page.getByText(/code.*3/i)).toBeVisible();
    await expect(page.getByText(/description.*10/i)).toBeVisible();
    await expect(page.getByText(/email/i)).toBeVisible();
    await expect(page.getByText(/role code already exists/i)).toBeVisible();
  });

  test('renders English validation text when the current language is English', async ({
    page,
  }) => {
    await page.context().addCookies([
      {
        name: 'saas-forge-locale',
        value: 'en-US',
        domain: '127.0.0.1',
        path: '/',
      },
    ]);
    await loginAsAdmin(page);
    await page.goto('/access/role-management');

    await expect(page.locator('html')).toHaveAttribute('lang', 'en-US');
  });

  test('renders Chinese validation text when the current language is Chinese', async ({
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
    await loginAsAdmin(page);
    await page.route('**/api/access/roles', (route) =>
      route.fulfill({
        status: 400,
        contentType: 'application/json',
        body: JSON.stringify({
          code: 'VAL_001',
          key: 'error.validation.failed',
          message: 'Validation failed',
          details: [
            {
              key: 'validation.required',
              message: 'Required',
              args: { field: 'name' },
            },
            {
              key: 'validation.type.invalid',
              message: 'Invalid type',
              args: { field: 'rank' },
            },
            {
              key: 'validation.string.minLength',
              message: 'Too small',
              args: { field: 'code', minLength: 3 },
            },
            {
              key: 'validation.string.maxLength',
              message: 'Too big',
              args: { field: 'description', maxLength: 10 },
            },
            {
              key: 'validation.string.email',
              message: 'Invalid email',
              args: { field: 'email' },
            },
            {
              key: 'error.role.code_exists',
              message: 'Role code already exists',
            },
          ],
        }),
      }),
    );

    await page.goto('/access/role-management');
    await page.getByRole('button', { name: /根角色|root/i }).click();
    await page.locator('input[name="name"]').fill('E2E 中文校验角色');
    await page.locator('input[name="code"]').fill('e2e_validation_zh');
    await page.locator('input[name="rank"]').fill('10');
    await page.getByRole('button', { name: /提交|submit/i }).click();

    await expect(page.locator('html')).toHaveAttribute('lang', 'zh-CN');
    await expect(page.getByText(/校验失败/)).toBeVisible();
    await expect(page.getByText(/不能为空/)).toBeVisible();
    await expect(page.getByText(/类型无效/)).toBeVisible();
    await expect(page.getByText(/长度不能少于 3/)).toBeVisible();
    await expect(page.getByText(/长度不能超过 10/)).toBeVisible();
    await expect(page.getByText(/邮箱地址/)).toBeVisible();
    await expect(page.getByText(/角色编码已存在/)).toBeVisible();
  });
});
