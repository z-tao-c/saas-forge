import {
  createParamDecorator,
  ExecutionContext,
  INestApplication,
} from '@nestjs/common';
import { createHttpTestApp } from '@/test/utils/nest';
import { seedAccessTestData } from '@/test/fixtures/access';
import { closeDatabase } from '@saas-forge/database';
import request from 'supertest';
import { UserAccessSnapshotController } from './user-access-snapshot.controller';
import { UserAccessSnapshotService } from './user-access-snapshot.service';

jest.mock('@thallesp/nestjs-better-auth', () => ({
  Session: createParamDecorator((_data: unknown, context: ExecutionContext) => {
    const request = context.switchToHttp().getRequest();
    return {
      user: {
        id: request.headers['x-test-user-id'],
      },
    };
  }),
}));

let app: INestApplication;

describe('UserAccessSnapshotController', () => {
  beforeAll(async () => {
    app = await createHttpTestApp({
      controllers: [UserAccessSnapshotController],
      providers: [UserAccessSnapshotService],
    });
  });

  beforeEach(async () => {
    await seedAccessTestData();
  });

  afterAll(async () => {
    await app?.close();
    await closeDatabase();
  });

  it('should return current session user access snapshot', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/user-access-snapshot')
      .set('x-test-user-id', '00000000-0000-7000-8000-000000000102')
      .expect(200);

    expect(response.body).toMatchObject({
      userId: '00000000-0000-7000-8000-000000000102',
      name: 'Noah Wong',
      email: 'noah.wong@example.com',
      phoneNumber: '+85260001002',
      image: 'https://example.com/avatars/noah.png',
      isSuperAdmin: false,
      maxRoleRank: 80,
      roles: expect.arrayContaining([
        expect.objectContaining({
          roleId: 'admin',
          code: 'admin',
          rank: 80,
        }),
        expect.objectContaining({
          roleId: '00000000-0000-7000-8000-000000000202',
          code: 'operations_manager',
          rank: 60,
        }),
      ]),
      permissions: expect.arrayContaining(['user.read', 'user.update']),
    });
  });

  it('should return empty access snapshot for missing session user', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/user-access-snapshot')
      .set('x-test-user-id', '00000000-0001-7000-8000-000000000999')
      .expect(200);

    expect(response.body).toMatchObject({
      userId: '00000000-0001-7000-8000-000000000999',
      name: '',
      email: '',
      phoneNumber: '',
      image: '',
      isSuperAdmin: false,
      maxRoleRank: 0,
      roles: [],
      permissions: [],
    });
  });
});
