import { Module } from '@nestjs/common';
import { APP_GUARD } from '@nestjs/core';
import { AccessContextGuard } from './authorization/access-context.guard.js';
import { PermissionGuard } from './authorization/permission.guard.js';
import { MenuController } from './menus/menu.controller.js';
import { MenuService } from './menus/menu.service.js';
import { PermissionController } from './permissions/permission.controller.js';
import { PermissionService } from './permissions/permission.service.js';
import { ProfileController } from './profile/profile.controller.js';
import { ProfileService } from './profile/profile.service.js';
import { RoleController } from './roles/role.controller.js';
import { RoleService } from './roles/role.service.js';
import { UserAccessSnapshotController } from './snapshots/user-access-snapshot.controller.js';
import { UserAccessSnapshotService } from './snapshots/user-access-snapshot.service.js';
import { UserController } from './users/user.controller.js';
import { UserListener } from './users/user.listener.js';
import { UserService } from './users/user.service.js';
import { AuditModule } from '../audit/audit.module.js';
import { AuthModule } from '../auth/auth.module.js';

@Module({
  imports: [AuditModule, AuthModule],
  controllers: [
    UserAccessSnapshotController,
    MenuController,
    RoleController,
    PermissionController,
    UserController,
    ProfileController,
  ],
  providers: [
    MenuService,
    PermissionService,
    ProfileService,
    RoleService,
    UserAccessSnapshotService,
    UserService,
    UserListener,
    {
      provide: APP_GUARD,
      useClass: AccessContextGuard,
    },
    {
      provide: APP_GUARD,
      useClass: PermissionGuard,
    },
  ],
})
export class AccessModule {}
