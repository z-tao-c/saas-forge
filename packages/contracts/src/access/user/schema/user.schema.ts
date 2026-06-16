import { z } from 'zod';
import type { PaginationQueryRequestDto } from '../../../shared';
import { createPaginationRequestSchema } from '../../../shared';
import { roleIdSchema } from '../../role';
import { idSchema } from '../../../shared';

export const userSortFieldSchema = z.enum([
  'name',
  'email',
  'createdAt',
  'updatedAt',
]);

export type UserSortField = z.infer<typeof userSortFieldSchema>;

export const queryUsersSchema = createPaginationRequestSchema({
  defaultPageSize: 10,
  maxPageSize: 100,
  sortFieldSchema: userSortFieldSchema,
}).extend({
  status: z.enum(['active', 'locked', 'disabled']).optional(),
  roleId: roleIdSchema.optional(),
});

export const replaceUserRolesSchema = z.object({
  roleIds: z.array(roleIdSchema),
});

const userStatusActionSchema = z.enum(['enable', 'disable', 'lock', 'unlock']);

export const updateUserStatusSchema = z.object({
  action: userStatusActionSchema,
  reason: z
    .string()
    .trim()
    .min(1, 'Reason can not be empty.')
    .max(500, 'Reason can not exceed 500 characters.'),
  lockedUntil: z.string().trim().min(1).optional().nullable(),
});

export const batchUpdateUserStatusSchema = z.object({
  userIds: z
    .array(idSchema)
    .min(1, 'User ids can not be empty.')
    .max(100, 'User ids can not exceed 100.'),
  action: userStatusActionSchema,
  reason: z
    .string()
    .trim()
    .min(1, 'Reason can not be empty.')
    .max(500, 'Reason can not exceed 500 characters.'),
  lockedUntil: z.string().trim().min(1).optional().nullable(),
});

export type QueryUsersRequest = PaginationQueryRequestDto<UserSortField> & {
  status?: 'active' | 'locked' | 'disabled' | undefined;
  roleId?: string | undefined;
};
export type ReplaceUserRolesRequest = z.infer<typeof replaceUserRolesSchema>;
export type UpdateUserStatusRequest = z.infer<typeof updateUserStatusSchema>;
export type BatchUpdateUserStatusRequest = z.infer<
  typeof batchUpdateUserStatusSchema
>;
