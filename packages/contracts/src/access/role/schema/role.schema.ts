import { z } from 'zod';
import type { PaginationQueryRequestDto } from '../../../shared';
import { createPaginationRequestSchema } from '../../../shared';
import {
  ROLE_CODE_MAX,
  ROLE_DESCRIPTION_MAX,
  ROLE_NAME_MAX,
  ROLE_RANK_MAX,
  ROLE_RANK_MIN,
} from '../role.constants';
import { idSchema } from '../../../shared';
import { SYSTEM_ROLE_IDS } from '../../access.constants';

export const roleIdSchema = z.union([
  idSchema,
  z.literal(SYSTEM_ROLE_IDS.SUPER_ADMIN),
  z.literal(SYSTEM_ROLE_IDS.ADMIN),
  z.literal(SYSTEM_ROLE_IDS.MEMBER),
]);

export const roleSortFieldSchema = z.enum([
  'name',
  'code',
  'rank',
  'createdAt',
  'updatedAt',
]);

export type RoleSortField = z.infer<typeof roleSortFieldSchema>;

export const queryRolesSchema = createPaginationRequestSchema({
  defaultPageSize: 10,
  maxPageSize: 100,
  sortFieldSchema: roleSortFieldSchema,
});

export const createRoleSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, 'Role name can not be empty.')
    .max(
      ROLE_NAME_MAX,
      `Role name can not exceed ${ROLE_NAME_MAX} characters.`,
    ),
  code: z
    .string()
    .trim()
    .min(1, 'Role code can not be empty.')
    .max(
      ROLE_CODE_MAX,
      `Role code can not exceed ${ROLE_CODE_MAX} characters.`,
    ),
  parentId: roleIdSchema.optional().nullable(),
  description: z
    .string()
    .max(
      ROLE_DESCRIPTION_MAX,
      `Role description can not exceed ${ROLE_DESCRIPTION_MAX} characters.`,
    )
    .optional()
    .nullable(),
  rank: z
    .number('Role rank should be a integer.')
    .int('Role rank should be a integer.')
    .min(ROLE_RANK_MIN, `Role rank must be at least ${ROLE_RANK_MIN}.`)
    .max(ROLE_RANK_MAX, `Role rank must be at most ${ROLE_RANK_MAX}.`),
});

export const deleteRoleSchema = z.object({
  deleteBoundPermissions: z.boolean().optional().default(false),
});

export const reorderRolesSchema = z.object({
  parentId: roleIdSchema.nullable(),
  roleIds: z.array(roleIdSchema).min(1),
});

export type CreateRoleRequest = z.infer<typeof createRoleSchema>;
export type UpdateRoleRequest = CreateRoleRequest;
export type DeleteRoleRequest = z.infer<typeof deleteRoleSchema>;
export type QueryRolesRequest = PaginationQueryRequestDto<RoleSortField>;
export type ReorderRolesRequest = z.infer<typeof reorderRolesSchema>;
