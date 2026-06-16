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
import { RoleController } from './role.controller';
import { RoleService } from './role.service';
import { UserAccessSnapshotService } from '../snapshots/user-access-snapshot.service';

let app: INestApplication;

describe('RoleController', () => {
  beforeAll(async () => {
    app = await createHttpTestApp({
      controllers: [RoleController],
      providers: [RoleService, UserAccessSnapshotService],
    });
  });

  beforeEach(async () => {
    await seedAccessTestData();
  });

  afterAll(async () => {
    await app?.close();
    await closeDatabase();
  });

  it('should return role tree', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/role-tree')
      .expect(200);

    expect(response.body).toHaveLength(4);
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: 'super_admin',
          code: 'super_admin',
        }),
        expect.objectContaining({
          id: 'admin',
          code: 'admin',
        }),
        expect.objectContaining({
          id: 'member',
          code: 'member',
        }),
        expect.objectContaining({
          id: '00000000-0000-7000-8000-000000000201',
          code: 'platform_admin',
          children: expect.arrayContaining([
            expect.objectContaining({
              id: '00000000-0000-7000-8000-000000000202',
              code: 'operations_manager',
              children: expect.arrayContaining([
                expect.objectContaining({
                  id: '00000000-0000-7000-8000-000000000203',
                  code: 'support_agent',
                }),
              ]),
            }),
            expect.objectContaining({
              id: '00000000-0000-7000-8000-000000000204',
              code: 'billing_analyst',
            }),
            expect.objectContaining({
              id: '00000000-0000-7000-8000-000000000205',
              code: 'risk_analyst',
            }),
          ]),
        }),
      ]),
    );
  });

  it('should return paginated roles', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/roles?page=1&pageSize=2')
      .expect(200);

    expect(response.body).toMatchObject({
      total: 8,
      page: 1,
      pageSize: 2,
      totalPages: 4,
    });
    expect(response.body.items).toHaveLength(2);
    expect(response.body.items[0]).toMatchObject({
      id: 'member',
      code: 'member',
    });
  });

  it('should filter roles by keyword', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/roles?page=1&pageSize=10&keyword=support_agent')
      .expect(200);

    expect(response.body).toMatchObject({
      total: 1,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });
    expect(response.body.items[0]).toMatchObject({
      id: '00000000-0000-7000-8000-000000000203',
      code: 'support_agent',
    });
  });

  it('should return validation error when create payload is invalid', async () => {
    const response = await request(app.getHttpServer())
      .post('/access/roles')
      .send({
        name: 'Too Powerful',
        code: 'too_powerful',
        rank: 100,
      })
      .expect(400);

    expect(response.body).toMatchObject({
      code: ERROR_CODES.VALIDATION_FAILED.code,
    });
  });

  it('should return role rank exceeds caller when creating higher-ranked role', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 30,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/roles')
        .send({
          name: 'Finance Manager',
          code: 'finance_manager',
          rank: 50,
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.ROLE_RANK_EXCEEDS_CALLER.code,
      });
    });
  });

  it('should return duplicate code when creating role with existing code', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/roles')
        .send({
          name: 'Duplicate Operations',
          code: 'operations_manager',
          rank: 40,
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.ROLE_CODE_EXISTS.code,
      });
    });
  });

  it('should return parent not found when creating under missing parent', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/roles')
        .send({
          name: 'Compliance Reviewer',
          code: 'compliance_reviewer',
          parentId: '00000000-0001-7000-8000-000000000999',
          rank: 30,
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.ROLE_PARENT_NOT_FOUND.code,
      });
    });
  });

  it('should create role successfully', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/roles')
        .send({
          name: 'Compliance Reviewer',
          code: 'compliance_reviewer',
          parentId: '00000000-0000-7000-8000-000000000202',
          description: 'Reviews compliance reports.',
          rank: 30,
        })
        .expect(201);

      expect(response.body).toMatchObject({
        code: 'compliance_reviewer',
        name: 'Compliance Reviewer',
        parentId: '00000000-0000-7000-8000-000000000202',
        rank: 30,
        type: 'custom',
        isSystem: false,
      });
      expect(response.body.id).toMatch(
        /^[0-9a-f]{8}-[0-9a-f]{4}-7[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i,
      );
    });
  });

  it('should return role not found when updating missing role', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/roles/00000000-0001-7000-8000-000000000999/update')
        .send({
          id: '00000000-0001-7000-8000-000000000999',
          name: 'Missing Role',
          code: 'missing_role',
          parentId: null,
          description: null,
          rank: 20,
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.ROLE_NOT_FOUND.code,
      });
    });
  });

  it('should return system role update forbidden when updating system role', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/roles/00000000-0000-7000-8000-000000000201/update')
        .send({
          id: '00000000-0000-7000-8000-000000000201',
          name: 'Platform Owner',
          code: 'platform_owner',
          parentId: null,
          description: 'Updated system role.',
          rank: 80,
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.SYSTEM_ROLE_UPDATE_FORBIDDEN.code,
      });
    });
  });

  it('should return duplicate code when updating to existing code', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/roles/00000000-0000-7000-8000-000000000202/update')
        .send({
          id: '00000000-0000-7000-8000-000000000202',
          name: 'Operations Manager',
          code: 'support_agent',
          parentId: '00000000-0000-7000-8000-000000000201',
          description: 'Duplicate code attempt.',
          rank: 60,
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.ROLE_CODE_EXISTS.code,
      });
    });
  });

  it('should return parent self when updating parentId to itself', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/roles/00000000-0000-7000-8000-000000000202/update')
        .send({
          id: '00000000-0000-7000-8000-000000000202',
          name: 'Operations Manager',
          code: 'operations_manager',
          parentId: '00000000-0000-7000-8000-000000000202',
          description: 'Self parent update attempt.',
          rank: 60,
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.ROLE_PARENT_SELF.code,
      });
    });
  });

  it('should return circular relationship when updating parent to descendant', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/roles/00000000-0000-7000-8000-000000000202/update')
        .send({
          id: '00000000-0000-7000-8000-000000000202',
          name: 'Operations Manager',
          code: 'operations_manager',
          parentId: '00000000-0000-7000-8000-000000000203',
          description: 'Invalid parent update.',
          rank: 60,
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.ROLE_CIRCULAR_RELATIONSHIP.code,
      });
    });
  });

  it('should update role successfully', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/roles/00000000-0000-7000-8000-000000000202/update')
        .send({
          id: '00000000-0000-7000-8000-000000000202',
          name: 'Customer Operations Manager',
          code: 'customer_operations_manager',
          parentId: '00000000-0000-7000-8000-000000000201',
          description: 'Owns customer-facing operations.',
          rank: 50,
        })
        .expect(201);

      expect(response.body).toMatchObject({
        id: '00000000-0000-7000-8000-000000000202',
        name: 'Customer Operations Manager',
        code: 'customer_operations_manager',
        parentId: '00000000-0000-7000-8000-000000000201',
        description: 'Owns customer-facing operations.',
        rank: 50,
      });
    });
  });

  it('should return system role delete forbidden when deleting system role', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });

      const response = await request(app.getHttpServer())
        .post('/access/roles/admin/delete')
        .send({
          id: 'admin',
          deleteBoundPermissions: false,
        })
        .expect(400);

      expect(response.body).toMatchObject({
        code: ERROR_CODES.SYSTEM_ROLE_DELETE_FORBIDDEN.code,
      });
    });
  });

  it('should return reorder duplicate id when roleIds contain duplicates', async () => {
    const response = await request(app.getHttpServer())
      .post('/access/roles/reorder')
      .send({
        parentId: null,
        roleIds: ['admin', 'admin'],
      })
      .expect(400);

    expect(response.body).toMatchObject({
      code: ERROR_CODES.ROLE_REORDER_DUPLICATE_ID.code,
    });
  });

  it('should return reorder missing sibling when roleIds do not include every sibling', async () => {
    const response = await request(app.getHttpServer())
      .post('/access/roles/reorder')
      .send({
        parentId: null,
        roleIds: ['super_admin', 'admin'],
      })
      .expect(400);

    expect(response.body).toMatchObject({
      code: ERROR_CODES.ROLE_REORDER_MISSING_SIBLING.code,
    });
  });

  it('should return reorder parent mismatch when roleIds include a role from another parent', async () => {
    const response = await request(app.getHttpServer())
      .post('/access/roles/reorder')
      .send({
        parentId: null,
        roleIds: [
          'super_admin',
          'admin',
          'member',
          '00000000-0000-7000-8000-000000000202',
        ],
      })
      .expect(400);

    expect(response.body).toMatchObject({
      code: ERROR_CODES.ROLE_REORDER_PARENT_MISMATCH.code,
    });
  });

  it('should reorder root roles successfully', async () => {
    const response = await request(app.getHttpServer())
      .post('/access/roles/reorder')
      .send({
        parentId: null,
        roleIds: [
          '00000000-0000-7000-8000-000000000201',
          'member',
          'admin',
          'super_admin',
        ],
      })
      .expect(201);

    expect(response.body.map((item: { id: string }) => item.id)).toEqual([
      '00000000-0000-7000-8000-000000000201',
      'member',
      'admin',
      'super_admin',
    ]);
    expect(
      response.body.map((item: { sortOrder: number }) => item.sortOrder),
    ).toEqual([10, 20, 30, 40]);
  });

  it('should reorder child roles successfully', async () => {
    const response = await request(app.getHttpServer())
      .post('/access/roles/reorder')
      .send({
        parentId: '00000000-0000-7000-8000-000000000201',
        roleIds: [
          '00000000-0000-7000-8000-000000000205',
          '00000000-0000-7000-8000-000000000202',
          '00000000-0000-7000-8000-000000000204',
        ],
      })
      .expect(201);

    expect(response.body.map((item: { id: string }) => item.id)).toEqual([
      '00000000-0000-7000-8000-000000000205',
      '00000000-0000-7000-8000-000000000202',
      '00000000-0000-7000-8000-000000000204',
    ]);
    expect(
      response.body.map((item: { sortOrder: number }) => item.sortOrder),
    ).toEqual([10, 20, 30]);
  });

  it('should return role not found when replacing permissions for missing role', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });
      const response = await request(app.getHttpServer())
        .post(
          '/access/roles/00000000-0001-7000-8000-000000000202/permissions/replace',
        )
        .send({
          roleId: '00000000-0001-7000-8000-000000000202',
          permissionIds: [],
        })
        .expect(400);
      expect(response.body).toMatchObject({
        code: ERROR_CODES.ROLE_NOT_FOUND.code,
      });
    });
  });

  it('should return role rank exceeds caller when replacing permissions for higher-ranked role', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 5,
        isSuperAdmin: false,
      });
      const response = await request(app.getHttpServer())
        .post(
          '/access/roles/00000000-0000-7000-8000-000000000202/permissions/replace',
        )
        .send({
          roleId: '00000000-0000-7000-8000-000000000202',
          permissionIds: [],
        })
        .expect(400);
      expect(response.body).toMatchObject({
        code: ERROR_CODES.ROLE_RANK_EXCEEDS_CALLER.code,
      });
    });
  });

  it('should return permission not found when replacing with missing permission', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });
      const response = await request(app.getHttpServer())
        .post(
          '/access/roles/00000000-0000-7000-8000-000000000202/permissions/replace',
        )
        .send({
          roleId: '00000000-0000-7000-8000-000000000202',
          permissionIds: ['00000011-0000-7000-8000-000000000202'],
        })
        .expect(400);
      expect(response.body).toMatchObject({
        code: ERROR_CODES.PERMISSION_NOT_FOUND.code,
      });
    });
  });

  it('should return duplicate permission id when permissionIds contain duplicates', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });
      const response = await request(app.getHttpServer())
        .post(
          '/access/roles/00000000-0000-7000-8000-000000000202/permissions/replace',
        )
        .send({
          roleId: '00000000-0000-7000-8000-000000000202',
          permissionIds: [
            '00000000-0000-7000-8000-000000000301',
            '00000000-0000-7000-8000-000000000301',
          ],
        })
        .expect(400);
      expect(response.body).toMatchObject({
        code: ERROR_CODES.PERMISSION_DUPLICATE_ID.code,
      });
    });
  });

  it('should return protected role error when modifying protected role permissions', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 100,
        isSuperAdmin: false,
      });
      const response = await request(app.getHttpServer())
        .post(
          '/access/roles/00000000-0000-7000-8000-000000000201/permissions/replace',
        )
        .send({
          roleId: '00000000-0000-7000-8000-000000000201',
          permissionIds: [],
        })
        .expect(400);
      expect(response.body).toMatchObject({
        code: ERROR_CODES.ROLE_PERMISSION_PROTECTED.code,
      });
    });
  });

  it('should replace role permissions successfully', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });
      const response = await request(app.getHttpServer())
        .post(
          '/access/roles/00000000-0000-7000-8000-000000000202/permissions/replace',
        )
        .send({
          roleId: '00000000-0000-7000-8000-000000000202',
          permissionIds: ['00000000-0000-7000-8000-000000000301'],
        })
        .expect(201);
      expect(response.body).toMatchObject({
        roleId: '00000000-0000-7000-8000-000000000202',
        permissions: [
          {
            id: '00000000-0000-7000-8000-000000000301',
          },
        ],
      });
    });
  });

  it('should clear role permissions successfully', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });
      const response = await request(app.getHttpServer())
        .post(
          '/access/roles/00000000-0000-7000-8000-000000000202/permissions/replace',
        )
        .send({
          roleId: '00000000-0000-7000-8000-000000000202',
          permissionIds: [],
        })
        .expect(201);
      expect(response.body).toMatchObject({
        roleId: '00000000-0000-7000-8000-000000000202',
      });
      expect(response.body.permissions).toHaveLength(0);
    });
  });

  it('should delete newly created role successfully', async () => {
    await runAccessContext(async () => {
      setAccessContext({
        userId: 'caller-1',
        userName: 'Test User',
        maxRoleRank: 99,
        isSuperAdmin: false,
      });

      const createResponse = await request(app.getHttpServer())
        .post('/access/roles')
        .send({
          name: 'Temporary Auditor',
          code: 'temporary_auditor',
          rank: 10,
        })
        .expect(201);

      const deleteResponse = await request(app.getHttpServer())
        .post(`/access/roles/${createResponse.body.id}/delete`)
        .send({
          id: createResponse.body.id,
          deleteBoundPermissions: false,
        })
        .expect(201);

      expect(deleteResponse.body).toMatchObject({
        id: createResponse.body.id,
        code: 'temporary_auditor',
      });
    });
  });
});
