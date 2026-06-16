import { Injectable } from '@nestjs/common';
import type {
  PermissionDto,
  QueryPermissionsRequest,
} from '@saas-forge/contracts/access/permission';
import type {
  PaginatedResponseDto,
  ParsedPaginationQueryRequestDto,
} from '@saas-forge/contracts';
import { createPaginationMeta } from '@saas-forge/contracts';
import type { RolePermissionDto } from '@saas-forge/contracts/access/role';
import {
  getDatabase,
  permission,
  rolePermission,
  type DatabaseQueryClient,
} from '@saas-forge/database';
import { and, asc, count, eq, ilike, or } from 'drizzle-orm';

@Injectable()
export class PermissionService {
  async queryRolePermissions(roleId: string): Promise<RolePermissionDto> {
    return queryRolePermissionsByClient(roleId, getDatabase().db);
  }

  async queryPermissions(
    payload: ParsedPaginationQueryRequestDto<QueryPermissionsRequest>,
  ): Promise<
    PaginatedResponseDto<
      PermissionDto,
      {
        categories: string[];
      }
    >
  > {
    const db = getDatabase().db;
    const keyword = payload.keyword?.trim();
    const category = payload.category?.trim();
    const filters = [
      keyword
        ? or(
            ilike(permission.code, `%${keyword}%`),
            ilike(permission.category, `%${keyword}%`),
          )
        : undefined,
      category ? eq(permission.category, category) : undefined,
    ].filter(Boolean);
    const where = filters.length ? and(...filters) : undefined;
    const offset = (payload.page - 1) * payload.pageSize;

    const [rows, totalRows, categoryRows] = await Promise.all([
      db
        .select({
          id: permission.id,
          code: permission.code,
          category: permission.category,
          createAt: permission.createdAt,
          updateAt: permission.updatedAt,
        })
        .from(permission)
        .where(where)
        .orderBy(asc(permission.category), asc(permission.code))
        .limit(payload.pageSize)
        .offset(offset),
      db
        .select({ value: count() })
        .from(permission)
        .where(where)
        .then((items) => items[0]?.value ?? 0),
      db
        .selectDistinct({ category: permission.category })
        .from(permission)
        .orderBy(asc(permission.category)),
    ]);

    return {
      items: rows,
      ...createPaginationMeta(
        Number(totalRows),
        payload.page,
        payload.pageSize,
      ),
      categories: categoryRows.map((row) => row.category),
    };
  }
}

async function queryRolePermissionsByClient(
  roleId: string,
  client: DatabaseQueryClient,
): Promise<RolePermissionDto> {
  const permissions = await client
    .select({
      id: rolePermission.permissionId,
      code: permission.code,
      category: permission.category,
      createAt: permission.createdAt,
      updateAt: permission.updatedAt,
    })
    .from(rolePermission)
    .innerJoin(permission, eq(rolePermission.permissionId, permission.id))
    .where(eq(rolePermission.roleId, roleId))
    .orderBy(asc(permission.category), asc(permission.code));

  return {
    roleId,
    permissions,
  };
}
