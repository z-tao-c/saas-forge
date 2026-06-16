import { createHttpTestApp } from '@/test/utils/nest';
import { INestApplication } from '@nestjs/common';
import { PermissionController } from './permission.controller';
import { closeDatabase } from '@saas-forge/database';
import request from 'supertest';
import { PermissionService } from './permission.service';
import { UserAccessSnapshotService } from '../snapshots/user-access-snapshot.service';
import { ERROR_CODES } from '@saas-forge/contracts/error';
import { seedAccessTestData } from '@/test/fixtures/access';

let app: INestApplication;

describe('PermissionController', () => {
  beforeAll(async () => {
    app = await createHttpTestApp({
      controllers: [PermissionController],
      providers: [PermissionService, UserAccessSnapshotService],
    });
  });

  beforeEach(async () => {
    await seedAccessTestData();
  });

  afterAll(async () => {
    await app?.close();
    await closeDatabase();
  });

  it('should return validation error when roleId is invalid', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/role-permissions/role-1')
      .expect(400);
    expect(response.body).toMatchObject({
      code: ERROR_CODES.VALIDATION_FAILED.code,
    });
  });

  it('should return role permissions when role exists', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/role-permissions/00000000-0000-7000-8000-000000000201')
      .expect(200);
    expect(response.body).toMatchObject({
      roleId: '00000000-0000-7000-8000-000000000201',
      permissions: [
        {
          id: '00000000-0000-7000-8000-000000000301',
        },
        {
          id: '00000000-0000-7000-8000-000000000305',
        },
      ],
    });
  });

  it('should return paginated permissions', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/permissions?page=1&pageSize=2')
      .expect(200);

    expect(response.body).toMatchObject({
      total: 6,
      page: 1,
      pageSize: 2,
      totalPages: 3,
    });

    expect(response.body.items).toHaveLength(2);
  });

  it('should filter permissions by keyword', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/permissions?page=1&pageSize=10&keyword=user')
      .expect(200);

    expect(response.body).toMatchObject({
      total: 2,
      page: 1,
      pageSize: 10,
      totalPages: 1,
    });

    expect(response.body.items).toHaveLength(2);
  });

  it('should return empty items when page exceeds total pages', async () => {
    const response = await request(app.getHttpServer())
      .get(
        '/access/permissions?page=2&pageSize=10&keyword=update&category=user',
      )
      .expect(200);

    expect(response.body).toMatchObject({
      total: 1,
      page: 2,
      pageSize: 10,
      totalPages: 1,
      items: [],
    });
  });

  //it('', async () => {});
});
