import { Injectable } from '@nestjs/common';
import type { UserAccessSnapshotResponseDto } from '@saas-forge/contracts/access/user-access-snapshot';
import {
  getDatabase,
  permission,
  role,
  rolePermission,
  user,
  userRole,
} from '@saas-forge/database';
import { eq } from 'drizzle-orm';
import {
  getUserAccessSnapshotCacheKey,
  getUserAccessSnapshotCacheKeys,
} from '../../cache/cache-key';
import { CacheService } from '../../cache/service/cache.service';
import { buildUserAccessSnapshot } from './user-access-snapshot.mapper';

const USER_ACCESS_SNAPSHOT_CACHE_TTL_SECONDS = 600;

@Injectable()
export class UserAccessSnapshotService {
  constructor(private readonly cacheService: CacheService) {}

  async queryUserAccessSnapshot(
    userId: string,
  ): Promise<UserAccessSnapshotResponseDto> {
    const cacheKey = getUserAccessSnapshotCacheKey(userId);
    const snapshot = await this.cacheService.getOrSet(
      cacheKey,
      async () => {
        const db = getDatabase().db;
        const [userInfo, accessRows] = await Promise.all([
          db
            .select({
              name: user.name,
              email: user.email,
              phoneNumber: user.phoneNumber,
              image: user.image,
            })
            .from(user)
            .where(eq(user.id, userId))
            .then((rows) => rows[0]),
          db
            .select({
              userRoleId: userRole.id,
              roleId: userRole.roleId,
              roleName: role.name,
              roleCode: role.code,
              roleRank: role.rank,
              roleDescription: role.description,
              roleType: role.type,
              roleIsSystem: role.isSystem,
              roleCreatedAt: role.createdAt,
              permissionCode: permission.code,
            })
            .from(userRole)
            .innerJoin(role, eq(userRole.roleId, role.id))
            .leftJoin(
              rolePermission,
              eq(userRole.roleId, rolePermission.roleId),
            )
            .leftJoin(
              permission,
              eq(rolePermission.permissionId, permission.id),
            )
            .where(eq(userRole.userId, userId)),
        ]);

        return buildUserAccessSnapshot(userId, userInfo, accessRows);
      },
      {
        ttl: USER_ACCESS_SNAPSHOT_CACHE_TTL_SECONDS,
      },
    );

    return snapshot as UserAccessSnapshotResponseDto;
  }

  async invalidate(userIds: string[]) {
    await this.cacheService.delMany(getUserAccessSnapshotCacheKeys(userIds));
  }
}
