import { createHttpTestApp } from '@/test/utils/nest';
import { seedAccessTestData } from '@/test/fixtures/access';
import { closeDatabase } from '@saas-forge/database';
import { MenuController } from './menu.controller';
import { MenuService } from './menu.service';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';

let app: INestApplication;

describe('MenuController', () => {
  beforeAll(async () => {
    await seedAccessTestData();
    app = await createHttpTestApp({
      controllers: [MenuController],
      providers: [MenuService],
    });
  });

  afterAll(async () => {
    await app.close();
    await closeDatabase();
  });

  it('returns active menus as a menu tree through the real menu service', async () => {
    const response = await request(app.getHttpServer())
      .get('/access/menus')
      .expect(200);

    expect(response.body).toHaveLength(2);
    expect(response.body[1]).toMatchObject({
      id: '00000000-0000-7000-8000-000000000602',
      code: 'access',
      children: expect.arrayContaining([
        expect.objectContaining({
          id: '00000000-0000-7000-8000-000000000603',
          code: 'access.users',
          permission: 'user.read',
        }),
      ]),
    });
  });
});
