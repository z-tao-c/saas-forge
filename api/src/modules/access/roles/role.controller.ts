import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import type {
  CreateRoleRequest,
  DeleteRoleRequest,
  QueryRolesRequest,
  ReorderRolesRequest,
  RoleListItemDto,
  RolePermissionDto,
  RoleTreeNodeDto,
  UpdateRoleRequest,
} from '@saas-forge/contracts/access/role';
import {
  createRoleSchema,
  deleteRoleSchema,
  queryRolesSchema,
  reorderRolesSchema,
  roleIdSchema,
} from '@saas-forge/contracts/access/role';
import {
  replaceRolePermissionsSchema,
  type ReplaceRolePermissionsRequest,
} from '@saas-forge/contracts/access/permission';
import type {
  PaginatedResponseDto,
  ParsedPaginationQueryRequestDto,
} from '@saas-forge/contracts';
import { PermissionCodes } from '@saas-forge/contracts/authz';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { RequirePermission } from '../authorization/require-permission.decorator';
import { RoleService } from './role.service';
import { AuditLog } from '../../audit/decorators/audit-log.decorator';
import { AuditActions } from '@saas-forge/contracts/audit';

@Controller('access')
export class RoleController {
  constructor(private readonly roleService: RoleService) {}

  @Get('role-tree')
  @RequirePermission({
    permissions: [
      PermissionCodes.ROLE_PERMISSION_READ,
      PermissionCodes.ROLE_CREATE,
      PermissionCodes.ROLE_DELETE,
      PermissionCodes.ROLE_PERMISSION_ASSIGN,
    ],
  })
  async getRoleTree(): Promise<RoleTreeNodeDto[]> {
    return this.roleService.queryRoleTree();
  }

  @Get('roles')
  @RequirePermission({
    permissions: [
      PermissionCodes.USER_ROLE_READ,
      PermissionCodes.USER_ROLE_ASSIGN,
    ],
  })
  async getRoles(
    @Query(new ZodValidationPipe(queryRolesSchema))
    payload: ParsedPaginationQueryRequestDto<QueryRolesRequest>,
  ): Promise<PaginatedResponseDto<RoleListItemDto>> {
    return this.roleService.queryRoles(payload);
  }

  @Post('roles')
  @RequirePermission({
    permissions: [PermissionCodes.ROLE_CREATE],
  })
  @AuditLog({
    action: AuditActions.ROLE.CREATE,
  })
  async createRole(
    @Body(new ZodValidationPipe(createRoleSchema))
    payload: CreateRoleRequest,
  ): Promise<RoleTreeNodeDto> {
    return this.roleService.createRole(payload);
  }

  @Post('roles/:roleId/update')
  @RequirePermission({
    permissions: [PermissionCodes.ROLE_UPDATE],
  })
  @AuditLog({
    action: AuditActions.ROLE.UPDATE,
    resourceId: req => req.params.roleId
  })
  async updateRole(
    @Param('roleId', new ZodValidationPipe(roleIdSchema)) roleId: string,
    @Body(new ZodValidationPipe(createRoleSchema))
    payload: UpdateRoleRequest,
  ): Promise<RoleTreeNodeDto> {
    return this.roleService.updateRole(roleId, payload);
  }

  @Post('roles/:roleId/delete')
  @RequirePermission({
    permissions: [PermissionCodes.ROLE_DELETE],
  })
  @AuditLog({
    action: AuditActions.ROLE.DELETE,
    resourceId: req => req.params.roleId
  })
  async deleteRole(
    @Param('roleId', new ZodValidationPipe(roleIdSchema)) roleId: string,
    @Body(new ZodValidationPipe(deleteRoleSchema))
    payload: DeleteRoleRequest,
  ): Promise<RoleTreeNodeDto> {
    return this.roleService.deleteRole(roleId, payload);
  }

  @Post('roles/reorder')
  @RequirePermission({
    permissions: [PermissionCodes.ROLE_UPDATE],
  })
  @AuditLog({
    action: AuditActions.ROLE.REORDER,
  })
  async reorderRoles(
    @Body(new ZodValidationPipe(reorderRolesSchema))
    payload: ReorderRolesRequest,
  ): Promise<RoleTreeNodeDto[]> {
    return this.roleService.reorderRoles(payload);
  }

  @Post('roles/:roleId/permissions/replace')
  @RequirePermission({
    permissions: [
      PermissionCodes.ROLE_PERMISSION_ASSIGN,
    ],
  })
  @AuditLog({
    action: AuditActions.ROLE.ASSIGN_PERMISSION,
    resourceId: req => req.params.roleId
  })
  async replaceRolePermissions(
    @Param('roleId', new ZodValidationPipe(roleIdSchema)) roleId: string,
    @Body(new ZodValidationPipe(replaceRolePermissionsSchema))
    payload: ReplaceRolePermissionsRequest,
  ): Promise<RolePermissionDto> {
    return this.roleService.replaceRolePermissions(roleId, payload);
  }
}
