import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  getAccessContext,
  mergeAccessContext,
} from '../../../common/context/access-context';
import type { PermissionMode } from './require-permission.decorator';
import { REQUIRE_PERMISSION_KEY } from './require-permission.decorator';
import {
  hasAllPermission,
  hasAnyPermission,
} from './policies/permission-match.policy';
import { UserAccessSnapshotService } from '../snapshots/user-access-snapshot.service';

@Injectable()
export class PermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly userAccessSnapshotService: UserAccessSnapshotService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const meta = this.reflector.getAllAndOverride<{
      mode: PermissionMode;
      permissions: string[];
    }>(REQUIRE_PERMISSION_KEY, [context.getHandler(), context.getClass()]);

    if (!meta) {
      return true;
    }

    const accessContext = getAccessContext();
    const userId = accessContext?.userId;

    if (!userId) {
      return false;
    }

    const snapshot =
      await this.userAccessSnapshotService.queryUserAccessSnapshot(userId);
    mergeAccessContext({
      userName: snapshot.name,
      maxRoleRank: snapshot.maxRoleRank,
      isSuperAdmin: snapshot.isSuperAdmin,
    });

    if (meta.mode === 'all') {
      return hasAllPermission(snapshot, meta.permissions);
    }

    return hasAnyPermission(snapshot, meta.permissions);
  }
}
