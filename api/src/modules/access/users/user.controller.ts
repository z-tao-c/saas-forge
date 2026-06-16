import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { PermissionCodes } from '@saas-forge/contracts/authz';
import type {
  BatchUpdateUserStatusRequest,
  QueryUsersRequest,
  ReplaceUserRolesRequest,
  SuperAdminRemovalCheckDto,
  UpdateUserStatusRequest,
  UserListItemDto,
  UserRoleAccessDto,
  UserStatusBatchUpdateResultDto,
  UserStatusUpdateResultDto,
} from '@saas-forge/contracts/access/user';
import {
  type PaginatedResponseDto,
  type ParsedPaginationQueryRequestDto,
} from '@saas-forge/contracts';
import { AuditActions, idSchema } from '@saas-forge/contracts';
import {
  batchUpdateUserStatusSchema,
  queryUsersSchema,
  replaceUserRolesSchema,
  updateUserStatusSchema,
} from '@saas-forge/contracts/access/user';
import { ZodValidationPipe } from '../../../common/pipes/zod-validation.pipe';
import { RequirePermission } from '../authorization/require-permission.decorator';
import { UserService } from './user.service';
import { AuditLog } from '../../audit/decorators/audit-log.decorator';

@Controller('access')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Get('users')
  @RequirePermission({
    permissions: [
      PermissionCodes.USER_READ,
      PermissionCodes.USER_ROLE_READ,
    ],
  })
  async getUsers(
    @Query(new ZodValidationPipe(queryUsersSchema))
    payload: ParsedPaginationQueryRequestDto<QueryUsersRequest>,
  ): Promise<PaginatedResponseDto<UserListItemDto>> {
    return this.userService.queryUsers(payload);
  }

  @Get('users/:userId/role-access')
  @RequirePermission({
    permissions: [
      PermissionCodes.USER_ROLE_READ,
      PermissionCodes.USER_ROLE_ASSIGN,
    ],
  })
  async getUserRoleAccess(
    @Param('userId', new ZodValidationPipe(idSchema)) userId: string,
  ): Promise<UserRoleAccessDto> {
    return this.userService.queryUserRoleAccess(userId);
  }

  @Get('users/:userId/super-admin-removal-check')
  @RequirePermission({
    permissions: [
      PermissionCodes.USER_ROLE_ASSIGN,
    ],
  })
  async getSuperAdminRemovalCheck(
    @Param('userId', new ZodValidationPipe(idSchema)) userId: string,
  ): Promise<SuperAdminRemovalCheckDto> {
    return this.userService.querySuperAdminRemovalCheck(userId);
  }

  @Post('users/:userId/roles/replace')
  @RequirePermission({
    permissions: [
      PermissionCodes.USER_ROLE_ASSIGN,
    ],
  })
  @AuditLog({
    action: AuditActions.USER.ASSIGN_ROLE,
    resourceId: req => req.params.userId
  })
  async replaceUserRoles(
    @Param('userId', new ZodValidationPipe(idSchema)) userId: string,
    @Body(new ZodValidationPipe(replaceUserRolesSchema))
    payload: ReplaceUserRolesRequest,
  ): Promise<UserRoleAccessDto> {
    return this.userService.replaceUserRoles(userId, payload);
  }

  @Post('users/:userId/status/update')
  @RequirePermission({
    permissions: [PermissionCodes.USER_UPDATE_STATUS],
  })
  @AuditLog({
    action: AuditActions.USER.UPDATE_STATUS,
    resourceId: req => req.params.userId
  })
  async updateUserStatus(
    @Param('userId', new ZodValidationPipe(idSchema)) userId: string,
    @Body(new ZodValidationPipe(updateUserStatusSchema))
    payload: UpdateUserStatusRequest,
  ): Promise<UserStatusUpdateResultDto> {
    return this.userService.updateUserStatus(userId, payload);
  }

  @Post('users/status/batch-update')
  @RequirePermission({
    permissions: [PermissionCodes.USER_UPDATE_STATUS],
  })
  @AuditLog({
    action: AuditActions.USER.BATCH_UPDATE_STATUS
  })
  async batchUpdateUserStatus(
    @Body(new ZodValidationPipe(batchUpdateUserStatusSchema))
    payload: BatchUpdateUserStatusRequest,
  ): Promise<UserStatusBatchUpdateResultDto> {
    return this.userService.batchUpdateUserStatus(payload);
  }
}
