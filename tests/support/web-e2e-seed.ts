import { scryptSync } from 'node:crypto';
import { eq, inArray } from 'drizzle-orm';
import {
  account,
  closeDatabase,
  getDatabase,
  permission,
  role,
  rolePermission,
  seedDatabase,
  user,
  userRole,
} from '@saas-forge/database';
import { SYSTEM_ROLE_IDS, } from '@saas-forge/contracts/access';
import { PermissionCodes } from '@saas-forge/contracts/authz';

export const WEB_E2E_PASSWORD = 'WebE2ePass123!';

export const webE2eUsers = {
  admin: {
    id: e2eUuid(1),
    email: 'admin@admin.com',
    name: 'Admin',
  },
  normal: {
    id: e2eUuid(2),
    email: 'normal.e2e@example.com',
    name: 'Normal E2E User',
  },
  readOnly: {
    id: e2eUuid(3),
    email: 'readonly.e2e@example.com',
    name: 'Read Only E2E User',
  },
  roleManager: {
    id: e2eUuid(4),
    email: 'role.manager.e2e@example.com',
    name: 'Role Manager E2E User',
  },
} as const;

export const webE2eRoles = {
  normal: {
    id: e2eUuid(101),
    code: 'e2e_normal',
    name: 'E2E Normal',
    rank: 5,
  },
  readOnly: {
    id: e2eUuid(102),
    code: 'e2e_readonly',
    name: 'E2E Read Only',
    rank: 20,
  },
  roleManager: {
    id: e2eUuid(103),
    code: 'e2e_role_manager',
    name: 'E2E Role Manager',
    rank: 30,
  },
  highRank: {
    id: e2eUuid(104),
    code: 'e2e_high_rank',
    name: 'E2E High Rank',
    rank: 70,
  },
} as const;

const fixedPasswordHash = hashPasswordWithSalt(
  WEB_E2E_PASSWORD,
  '11111111111111111111111111111111',
);
const extraUsers = Array.from({ length: 12 }, (_, index) => ({
  id: e2eUuid(20 + index),
  email: `extra${String(index + 1).padStart(2, '0')}.e2e@example.com`,
  name: `Extra E2E User ${index + 1}`,
}));

export async function seedWebE2eDatabase(connectionString: string) {
  await seedDatabase({ connectionString });

  const { db } = getDatabase(connectionString);
  try {
    await db.transaction(async (tx) => {
      const permissionRows = await tx
        .select({ id: permission.id, code: permission.code })
        .from(permission)
        .where(
          inArray(permission.code, [
            PermissionCodes.USER_READ,
            PermissionCodes.USER_UPDATE,
            PermissionCodes.USER_DISABLE,
            PermissionCodes.USER_ROLE_READ,
            PermissionCodes.ROLE_READ,
            PermissionCodes.ROLE_CREATE,
            PermissionCodes.ROLE_UPDATE,
            PermissionCodes.ROLE_DELETE,
            PermissionCodes.ROLE_PERMISSION_READ,
            PermissionCodes.ROLE_PERMISSION_ASSIGN,
            PermissionCodes.ROLE_PERMISSION_REMOVE,
          ]),
        );
      const permissionIdByCode = new Map(
        permissionRows.map((row) => [row.code, row.id]),
      );

      await tx.delete(user).where(eq(user.email, webE2eUsers.admin.email));

      await tx
        .insert(user)
        .values([
          createUser(webE2eUsers.admin),
          createUser(webE2eUsers.normal),
          createUser(webE2eUsers.readOnly),
          createUser(webE2eUsers.roleManager),
          ...extraUsers.map(createUser),
        ]);

      await tx
        .insert(account)
        .values([
          createCredentialAccount(e2eUuid(201), webE2eUsers.admin.id),
          createCredentialAccount(e2eUuid(202), webE2eUsers.normal.id),
          createCredentialAccount(e2eUuid(203), webE2eUsers.readOnly.id),
          createCredentialAccount(e2eUuid(204), webE2eUsers.roleManager.id),
        ]);

      await tx
        .insert(role)
        .values([
          createRole(webE2eRoles.normal),
          createRole(webE2eRoles.readOnly),
          createRole(webE2eRoles.roleManager),
          createRole(webE2eRoles.highRank),
        ]);

      await tx
        .insert(userRole)
        .values([
          createUserRole(
            e2eUuid(301),
            webE2eUsers.admin.id,
            SYSTEM_ROLE_IDS.SUPER_ADMIN,
          ),
          createUserRole(
            e2eUuid(302),
            webE2eUsers.normal.id,
            webE2eRoles.normal.id,
          ),
          createUserRole(
            e2eUuid(303),
            webE2eUsers.readOnly.id,
            webE2eRoles.readOnly.id,
          ),
          createUserRole(
            e2eUuid(304),
            webE2eUsers.roleManager.id,
            webE2eRoles.roleManager.id,
          ),
          ...extraUsers.map((extraUser, index) =>
            createUserRole(
              e2eUuid(320 + index),
              extraUser.id,
              webE2eRoles.normal.id,
            ),
          ),
        ]);

      await tx
        .insert(rolePermission)
        .values([
          ...createRolePermissions(
            e2eUuid(401),
            webE2eRoles.readOnly.id,
            permissionIdByCode,
            [
              PermissionCodes.USER_READ,
              PermissionCodes.USER_ROLE_READ,
            ],
          ),
          ...createRolePermissions(
            e2eUuid(411),
            webE2eRoles.roleManager.id,
            permissionIdByCode,
            [
              PermissionCodes.ROLE_READ,
              PermissionCodes.ROLE_CREATE,
              PermissionCodes.ROLE_UPDATE,
              PermissionCodes.ROLE_DELETE,
              PermissionCodes.ROLE_PERMISSION_READ,
              PermissionCodes.ROLE_PERMISSION_ASSIGN,
              PermissionCodes.ROLE_PERMISSION_REMOVE,
            ],
          ),
        ]);
    });
  } finally {
    await closeDatabase();
  }
}

function createUser(input: { id: string; email: string; name: string }) {
  return {
    id: input.id,
    name: input.name,
    email: input.email,
    emailVerified: true,
    status: 'active' as const,
  };
}

function createCredentialAccount(id: string, userId: string) {
  return {
    id,
    accountId: userId,
    providerId: 'credential',
    userId,
    password: fixedPasswordHash,
  };
}

function createRole(input: {
  id: string;
  code: string;
  name: string;
  rank: number;
}) {
  return {
    id: input.id,
    code: input.code,
    name: input.name,
    rank: input.rank,
    sortOrder: input.rank,
    isSystem: false,
  };
}

function createUserRole(
  id: string,
  targetUserId: string,
  targetRoleId: string,
) {
  return {
    id,
    userId: targetUserId,
    roleId: targetRoleId,
  };
}

function createRolePermissions(
  firstId: string,
  roleId: string,
  permissionIdByCode: Map<string, string>,
  codes: string[],
) {
  const firstSequence = Number.parseInt(firstId.slice(-12), 16);
  return codes.map((code, index) => {
    const permissionId = permissionIdByCode.get(code);
    if (!permissionId) {
      throw new Error(`Missing permission for ${code}`);
    }

    return {
      id: e2eUuid(firstSequence + index),
      roleId,
      permissionId,
      isSystem: false,
      isProtected: false,
    };
  });
}

function e2eUuid(sequence: number) {
  return `0196f000-0000-7000-8000-${sequence.toString(16).padStart(12, '0')}`;
}

function hashPasswordWithSalt(password: string, salt: string) {
  const key = scryptSync(password.normalize('NFKC'), salt, 64, {
    N: 16384,
    r: 16,
    p: 1,
    maxmem: 128 * 16384 * 16 * 2,
  });

  return `${salt}:${key.toString('hex')}`;
}
