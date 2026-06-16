import { Controller, Get, Param, Query } from '@nestjs/common';
import type {
  PermissionDto,
  QueryPermissionsRequest,
} from '@saas-forge/contracts/access/permission';
import type {
  PaginatedResponseDto,
  ParsedPaginationQueryRequestDto,
} from '@saas-forge/contracts';
import { queryPermissionsSchema, } from '@saas-forge/contracts/access/permission';
import { PermissionCodes } from '@saas-forge/contracts/authz';
import {
  roleIdSchema,
  type RolePermissionDto,
} from '@saas-forge/contracts/access/role';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { RequirePermission } from '../authorization/require-permission.decorator';
import { PermissionService } from './permission.service';

@Controller('access')
export class PermissionController {
  constructor(private readonly permissionService: PermissionService) {}

  @Get('role-permissions/:roleId')
  @RequirePermission({
    permissions: [
      PermissionCodes.PERMISSION_READ,
      PermissionCodes.ROLE_PERMISSION_READ,
      PermissionCodes.ROLE_PERMISSION_ASSIGN,
    ],
  })
  async getRolePermissions(
    @Param('roleId', new ZodValidationPipe(roleIdSchema)) roleId: string,
  ): Promise<RolePermissionDto> {
    return this.permissionService.queryRolePermissions(roleId);
  }

  @Get('permissions')
  @RequirePermission({
    permissions: [
      PermissionCodes.ROLE_PERMISSION_READ,
      PermissionCodes.ROLE_PERMISSION_ASSIGN,
    ],
  })
  async getPermissionsList(
    @Query(new ZodValidationPipe(queryPermissionsSchema))
    payload: ParsedPaginationQueryRequestDto<QueryPermissionsRequest>,
  ): Promise<PaginatedResponseDto<PermissionDto, { categories: string[] }>> {
    return this.permissionService.queryPermissions(payload);
  }
}
