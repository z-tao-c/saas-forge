import {
  apiGet,
  apiPost,
  expect,
  expectForbidden,
  loginAsNormalUser,
  loginAsRole,
  test,
} from '../fixtures';
import { webE2eRoles, webE2eUsers } from '../../../support/web-e2e-seed';

test.describe('permission and RBAC', () => {
  test('blocks a normal user from administrator pages and hides menus', async ({
    page,
  }) => {
    await loginAsNormalUser(page);
    await page.goto('/access/role-management');

    await expectForbidden(page);
    await page.goto('/dashboard');
    await expect(
      page.getByRole('link', { name: /role management/i }),
    ).toHaveCount(0);
    await expect(
      page.getByRole('link', { name: /user management/i }),
    ).toHaveCount(0);
  });

  test('hides unauthorized user-management buttons for a read-only user', async ({
    page,
  }) => {
    await loginAsRole(page, 'readOnly');
    await page.goto('/access/user-management');
    await page.getByPlaceholder(/name, email or phone|name/i).fill('readonly');

    await expect(page).toHaveURL(/\/access\/user-management$/);
    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.getByTitle('Assign roles')).toHaveCount(0);
    await expect(
      page.getByTitle(/Lock user|Disable user|Enable user|Unlock user/),
    ).toHaveCount(0);
  });

  test('returns 403 when a normal user calls a protected backend API directly', async ({
    page,
  }) => {
    await loginAsNormalUser(page);

    const response = await apiPost(page, '/access/roles', {
      name: 'E2E Forbidden Role',
      code: 'e2e_forbidden_role',
      rank: 1,
      parentId: null,
    });

    expect(response.status()).toBe(403);
  });

  test('allows read-only users into lists but denies write APIs', async ({
    page,
  }) => {
    await loginAsRole(page, 'readOnly');
    await page.goto('/access/user-management');
    await page.getByPlaceholder(/name, email or phone|name/i).fill('readonly');

    await expect(page.getByRole('table')).toBeVisible();
    const create = await apiPost(page, '/access/roles', {
      name: 'E2E Read Only Create',
      code: 'e2e_read_only_create',
      rank: 1,
      parentId: null,
    });
    const update = await apiPost(
      page,
      `/access/users/${webE2eUsers.normal.id}/status/update`,
      {
        action: 'disable',
        reason: 'e2e',
      },
    );
    const remove = await apiPost(
      page,
      `/access/roles/${webE2eRoles.highRank.id}/delete`,
      {
        id: webE2eRoles.highRank.id,
        deleteBoundPermissions: true,
      },
    );

    expect(create.status()).toBe(403);
    expect(update.status()).toBe(403);
    expect(remove.status()).toBe(403);
  });

  test('prevents a low-rank role manager from managing higher-rank roles', async ({
    page,
  }) => {
    await loginAsRole(page, 'roleManager');

    const create = await apiPost(page, '/access/roles', {
      name: 'E2E Too High',
      code: 'e2e_too_high',
      rank: 70,
      parentId: null,
    });
    const update = await apiPost(
      page,
      `/access/roles/${webE2eRoles.highRank.id}/update`,
      {
        id: webE2eRoles.highRank.id,
        name: 'E2E High Rank Updated',
        code: webE2eRoles.highRank.code,
        rank: 70,
        parentId: null,
      },
    );

    expect(create.status()).toBe(400);
    expect(update.status()).toBe(400);
    await page.goto('/access/role-management');
    await expect(
      page.getByRole('button', { name: new RegExp(webE2eRoles.highRank.name) }),
    ).toBeVisible();
  });

  test('denies forged userId role replacement for another high-rank user', async ({
    page,
  }) => {
    await loginAsRole(page, 'roleManager');

    const response = await apiPost(
      page,
      `/access/users/${webE2eUsers.admin.id}/roles/replace`,
      {
        roleIds: [webE2eRoles.normal.id],
      },
    );

    expect([400, 403]).toContain(response.status());
  });
});
