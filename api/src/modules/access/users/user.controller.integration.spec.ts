import { createHttpTestApp } from '@/test/utils/nest';
import { seedAccessTestData } from '@/test/fixtures/access';
import {
  runAccessContext,
  setAccessContext,
} from '@/src/common/context/access-context';
import { INestApplication } from '@nestjs/common';
import { closeDatabase } from '@saas-forge/database';
import { ERROR_CODES } from '@saas-forge/contracts/error';
import request from 'supertest';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { UserAccessSnapshotService } from '../snapshots/user-access-snapshot.service';

let app: INestApplication;

describe('UserController', () => {
  beforeAll(async () => {
    app = await createHttpTestApp({
      controllers: [UserController],
      providers: [UserService, UserAccessSnapshotService],
    });
  });

  beforeEach(async () => {
    await seedAccessTestData();
  });

  afterAll(async () => {
    await app?.close();
    await closeDatabase();
  });

  it('should return paginated users with role summaries', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/users?page=1&pageSize=2')
      .expect(200);

    expect(response.body).toMatchObject({
      total: 3,
      page: 1,
      pageSize: 2,
      totalPages: 2,
    });
    expect(response.body.items).toHaveLength(2);
    expect(response.body.items[0]).toMatchObject({
      userId: '00000000-0000-7000-8000-000000000101',
      name: 'Ava Chen',
      maxRoleRank: 100,
      roles: expect.arrayContaining([
        expect.objectContaining({
          roleId: 'super_admin',
          code: 'super_admin',
        }),
        expect.objectContaining({
          roleId: '00000000-0000-7000-8000-000000000201',
          code: 'platform_admin',
        }),
      ]),
    });
  });

  it('should filter users by keyword, status, and roleId', async () => {
    const response = await request(app.getHttpServer())
      .get(
        '/access/users?page=1&pageSize=10&keyword=noah&status=active&roleId=00000000-0000-7000-8000-000000000202',
      )
      .expect(200);

    expect(response.body).toMatchObject({
      total: 1,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });
    expect(response.body.items[0]).toMatchObject({
      userId: '00000000-0000-7000-8000-000000000102',
      email: 'noah.wong@example.com',
      status: 'active',
    });
  });

  it('should return empty users when role filter has no matches', async () => {
    const response = await request(app.getHttpServer())
      .get(
        '/access/users?page=1&pageSize=10&roleId=00000000-0001-7000-8000-000000000999',
      )
      .expect(200);

    expect(response.body).toMatchObject({
      total: 0,
      page: 1,
      pageSize: 10,
      totalPages: 1,
      items: [],
    });
  });

  it('should return user role access', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/users/00000000-0000-7000-8000-000000000102/role-access')
      .expect(200);

    expect(response.body).toMatchObject({
      userId: '00000000-0000-7000-8000-000000000102',
      maxRoleRank: 80,
      roles: expect.arrayContaining([
        expect.objectContaining({
          roleId: 'admin',
          code: 'admin',
        }),
        expect.objectContaining({
          roleId: '00000000-0000-7000-8000-000000000202',
          code: 'operations_manager',
        }),
      ]),
      permissions: expect.arrayContaining([
        expect.objectContaining({
          id: '00000000-0000-7000-8000-000000000302',
          code: 'user.read',
        }),
        expect.objectContaining({
          id: '00000000-0000-7000-8000-000000000303',
          code: 'user.update',
        }),
      ]),
    });
  });

  it('should return user not found when querying missing user role access', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/users/00000000-0001-7000-8000-000000000999/role-access')
      .expect(400);

    expect(response.body).toMatchObject({
      code: ERROR_CODES.USER_NOT_FOUND.code,
    });
  });

  it('should return super admin removal check for regular user', async () => {
    const response = await request(app.getHttpServer())
      .get(
        '/access/users/00000000-0000-7000-8000-000000000102/super-admin-removal-check',
      )
      .expect(200);

    expect(response.body).toEqual({
      canRemove: true,
      isOnlySuperAdmin: false,
      superAdminUserCount: 1,
    });
  });

  it('should prevent removing the last super admin role assignment', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000101',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: true,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000101/roles/replace',
        )
        .send({
          userName: 'Test User',
          roleIds: ['00000000-0000-7000-8000-000000000201'],
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.SUPER_ADMIN_ROLE_LAST_ONE.code,
      });
    });
  });

  it('should report the only super admin as not removable', async () => {
    const response = await request(app.getHttpServer())
      .get(
        '/access/users/00000000-0000-7000-8000-000000000101/super-admin-removal-check',
      )
      .expect(200);

    expect(response.body).toEqual({
      canRemove: false,
      isOnlySuperAdmin: true,
      superAdminUserCount: 1,
    });
  });

  it('should return duplicate role id when replacing with duplicates', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000101',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000102/roles/replace',
        )
        .send({
          userName: 'Test User',
          roleIds: [
            '00000000-0000-7000-8000-000000000203',
            '00000000-0000-7000-8000-000000000203',
          ],
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.USER_ROLE_DUPLICATE_ID.code,
      });
    });
  });

  it('should return role not found when replacing with missing role', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000101',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000102/roles/replace',
        )
        .send({
          userName: 'Test User',
          roleIds: ['00000000-0001-7000-8000-000000000999'],
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.ROLE_NOT_FOUND.code,
      });
    });
  });

  it('should return target rank exceeds caller when replacing higher-ranked user roles', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000103',
        userName: 'Test User',
        maxRoleRank: 20,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000102/roles/replace',
        )
        .send({
          userName: 'Test User',
          roleIds: ['00000000-0000-7000-8000-000000000203'],
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.USER_ROLE_TARGET_RANK_EXCEEDS_CALLER.code,
      });
    });
  });

  it('should prevent users from granting themselves a higher-ranked role', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000103',
        userName: 'Test User',
        maxRoleRank: 50,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000103/roles/replace',
        )
        .send({
          userName: 'Test User',
          roleIds: ['super_admin'],
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.ROLE_RANK_EXCEEDS_CALLER.code,
      });
    });
  });

  it('should replace user roles successfully', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000101',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000102/roles/replace',
        )
        .send({
          userName: 'Test User',
          roleIds: ['00000000-0000-7000-8000-000000000203'],
        })
        .expect(201);

      expect(response.body).toMatchObject({
        userId: '00000000-0000-7000-8000-000000000102',
        maxRoleRank: 20,
        roles: [
          {
            roleId: '00000000-0000-7000-8000-000000000203',
            code: 'support_agent',
          },
        ],
      });
    });
  });

  it('should return invalid transition when disabling self', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000102',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000102/status/update',
        )
        .send({
          userName: 'Test User',
          action: 'disable',
          reason: 'Self-disable is not allowed.',
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.USER_STATUS_SELF_UNAVAILABLE_ACTION.code,
      });
    });
  });

  it('should prevent disabling the last usable super admin', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000102',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000101/status/update',
        )
        .send({
          userName: 'Test User',
          action: 'disable',
          reason: 'Attempt to disable the only super admin.',
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.USER_STATUS_LAST_USABLE_SUPER_ADMIN.code,
      });
    });
  });

  it('should prevent locking the last usable super admin', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000102',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000101/status/update',
        )
        .send({
          userName: 'Test User',
          action: 'lock',
          reason: 'Attempt to lock the only super admin.',
          lockedUntil: '2030-01-01T00:00:00.000Z',
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.USER_STATUS_LAST_USABLE_SUPER_ADMIN.code,
      });
    });
  });

  it('should return lock expiration required when locking without lockedUntil', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000101',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000102/status/update',
        )
        .send({
          userName: 'Test User',
          action: 'lock',
          reason: 'Missing lock expiration.',
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.USER_STATUS_LOCK_EXPIRATION_REQUIRED.code,
      });
    });
  });

  it('should return lock expiration invalid when lockedUntil is invalid', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000101',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000102/status/update',
        )
        .send({
          userName: 'Test User',
          action: 'lock',
          reason: 'Invalid lock expiration.',
          lockedUntil: 'not-a-date',
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.USER_STATUS_LOCK_EXPIRATION_INVALID.code,
      });
    });
  });

  it('should return lock expiration must be future when lockedUntil is in the past', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000101',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000102/status/update',
        )
        .send({
          userName: 'Test User',
          action: 'lock',
          reason: 'Past lock expiration.',
          lockedUntil: '2020-01-01T00:00:00.000Z',
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.USER_STATUS_LOCK_EXPIRATION_MUST_BE_FUTURE.code,
      });
    });
  });

  it('should return disabled user cannot be locked when locking disabled user', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000101',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000102/status/update',
        )
        .send({
          userName: 'Test User',
          action: 'disable',
          reason: 'Prepare disabled user.',
        })
        .expect(201);

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000102/status/update',
        )
        .send({
          userName: 'Test User',
          action: 'lock',
          reason: 'Disabled users cannot be locked.',
          lockedUntil: '2030-01-01T00:00:00.000Z',
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.USER_STATUS_DISABLED_USER_CANNOT_BE_LOCKED.code,
      });
    });
  });

  it('should update user status successfully', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000101',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post(
          '/access/users/00000000-0000-7000-8000-000000000102/status/update',
        )
        .send({
          action: 'lock',
          reason: 'Suspicious activity review.',
          lockedUntil: '2030-01-01T00:00:00.000Z',
        })
        .expect(201);

      expect(response.body).toMatchObject({
        changed: true,
        user: {
          userId: '00000000-0000-7000-8000-000000000102',
          status: 'locked',
          lockedUntil: '2030-01-01 00:00:00+00',
        },
      });
    });
  });

  it('should batch update user status successfully', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000101',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/users/status/batch-update')
        .send({
          userIds: [
            '00000000-0000-7000-8000-000000000102',
            '00000000-0000-7000-8000-000000000103',
          ],
          action: 'enable',
          reason: 'Access review completed.',
        })
        .expect(201);

      expect(response.body).toMatchObject({
        changedCount: 1,
      });
      expect(response.body.users).toHaveLength(2);
      expect(response.body.users).toEqual(
        expect.arrayContaining([
          expect.objectContaining({
            userId: '00000000-0000-7000-8000-000000000103',
            status: 'active',
          }),
        ]),
      );
    });
  });

  it('should return duplicate user id when batch updating duplicate users', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: '00000000-0000-7000-8000-000000000101',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/users/status/batch-update')
        .send({
          userIds: [
            '00000000-0000-7000-8000-000000000102',
            '00000000-0000-7000-8000-000000000102',
          ],
          action: 'enable',
          reason: 'Duplicate users should be rejected.',
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.USER_STATUS_DUPLICATE_ID.code,
      });
    });
  });
});
