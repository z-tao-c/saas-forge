import {
  apiGet,
  apiPost,
  expect,
  loginAsAdmin,
  loginAsRole,
  test,
} from '../fixtures';
import { webE2eRoles } from '../../../support/web-e2e-seed';

test.describe('role management', () => {
  test('loads role management and the role tree', async ({ page }) => {
    await loginAsAdmin(page);
    await page.goto('/access/role-management');

    await expect(page).toHaveURL(/\/access\/role-management$/);
    await expect(
      page.getByRole('heading', { name: /^role tree$/i }),
    ).toBeVisible();
    await expect(
      page.getByRole('button', { name: /super administrator/i }),
    ).toBeVisible();
  });

  test('creates, edits, assigns permissions, and deletes a role', async ({
    page,
  }) => {
    await loginAsAdmin(page);
    await page.goto('/access/role-management');

    const suffix = Date.now();
    const roleName = `E2E Role ${suffix}`;
    const roleCode = `e2e_role_${suffix}`;
    const editedName = `E2E Role Edited ${suffix}`;
    const roleTree = page
      .getByRole('heading', { name: /^role tree$/i })
      .locator('xpath=ancestor::section[1]');

    await page.getByRole('button', { name: /root/i }).click();
    await page.getByLabel(/name/i).fill(roleName);
    await page.getByLabel(/code/i).fill(roleCode);
    await page.getByLabel(/rank/i).fill('12');
    await page.getByRole('button', { name: /submit/i }).click();
    await expect(
      roleTree.getByRole('button', { name: new RegExp(roleName) }),
    ).toBeVisible();

    await roleTree.getByRole('button', { name: new RegExp(roleName) }).click();
    await page.getByRole('button', { name: /edit/i }).click();
    await page.getByLabel(/name/i).fill(editedName);
    await page.getByRole('button', { name: /submit/i }).click();
    await expect(page.getByText(/updated/i)).toBeVisible();
    await expect(
      roleTree.getByRole('button', { name: new RegExp(editedName) }),
    ).toBeVisible();

    await roleTree
      .getByRole('button', { name: new RegExp(editedName) })
      .click();
    await page.getByRole('button', { name: /permission/i }).click();
    await page.getByPlaceholder(/search name, code/i).fill('user:read');
    const permissionRow = page.getByRole('row').filter({
      has: page.getByText('user:read'),
    });
    await permissionRow
      .locator('input[type="checkbox"]')
      .check({ force: true });
    await page.getByRole('button', { name: /save permissions/i }).click();
    await expect(
      page.getByText(/Role permissions have been updated/i),
    ).toBeVisible();
    await expect(page.getByText('user:read')).toBeVisible();

    await roleTree
      .getByRole('button', { name: new RegExp(editedName) })
      .click();
    await roleTree.getByRole('button', { name: /^delete$/i }).click();
    await page.getByRole('button', { name: /delete role/i }).click();
    await expect(page.getByText(/role has been deleted/i)).toBeVisible();
    await expect(
      roleTree.getByRole('button', { name: new RegExp(editedName) }),
    ).toHaveCount(0);
  });

  test('permission changes take effect after the affected user logs in again', async ({
    page,
  }) => {
    await loginAsAdmin(page);

    const permissions = await apiGet(
      page,
      '/access/permissions?page=1&pageSize=100',
    );
    const payload = await permissions.json();
    const userRead = payload.items.find(
      (item: { code: string }) => item.code === 'user:read',
    );
    const userRoleRead = payload.items.find(
      (item: { code: string }) => item.code === 'user-role:read',
    );
    expect(userRead).toBeTruthy();
    expect(userRoleRead).toBeTruthy();

    await apiPost(
      page,
      `/access/roles/${webE2eRoles.normal.id}/permissions/replace`,
      {
        roleId: webE2eRoles.normal.id,
        permissionIds: [userRead.id, userRoleRead.id],
      },
    );
    await page.context().clearCookies();
    await page.goto('/login');

    await loginAsRole(page, 'normal');
    await page.goto('/access/user-management');

    await expect(page).toHaveURL(/\/access\/user-management$/);
    await expect(page.getByRole('table')).toBeVisible();
    await expect(page.getByTitle('Assign roles')).toHaveCount(0);
  });

  test('low-rank role managers cannot create or edit higher-rank roles', async ({
    page,
  }) => {
    await loginAsRole(page, 'roleManager');

    const create = await apiPost(page, '/access/roles', {
      name: 'E2E Too Tall',
      code: 'e2e_too_tall',
      rank: 70,
      parentId: null,
    });
    const edit = await apiPost(
      page,
      `/access/roles/${webE2eRoles.highRank.id}/update`,
      {
        id: webE2eRoles.highRank.id,
        name: 'E2E High Rank Edited',
        code: webE2eRoles.highRank.code,
        rank: 70,
        parentId: null,
      },
    );

    expect(create.status()).toBe(400);
    expect(edit.status()).toBe(400);
  });
});
